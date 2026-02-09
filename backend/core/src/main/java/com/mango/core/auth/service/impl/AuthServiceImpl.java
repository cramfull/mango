package com.mango.core.auth.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mango.core.auth.dto.request.SocialCompletionRequestDto;
import com.mango.core.auth.dto.response.CheckCodeResponseDto;
import com.mango.core.auth.dto.response.OAuth2ResponseDto;
import com.mango.core.auth.dto.response.RefreshServiceResponseDto;
import com.mango.core.auth.dto.response.SocialCompletionServiceResponseDto;
import com.mango.core.auth.dto.response.SocialInfoResponseDto;
import com.mango.core.auth.jwt.JwtProvider;
import com.mango.core.auth.service.AuthService;
import com.mango.core.auth.service.SocialUnlinkService;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import com.mango.core.common.util.PhoneNumberUtil;
import com.mango.core.common.util.SmsUtil;
import com.mango.core.user.entity.Address;
import com.mango.core.user.entity.SocialProvider;
import com.mango.core.user.entity.SocialUser;
import com.mango.core.user.entity.User;
import com.mango.core.user.repository.AddressRepository;
import com.mango.core.user.repository.SocialUserRepository;
import com.mango.core.user.repository.UserRepository;
import java.time.Duration;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final RedisTemplate<String, String> redisTemplate;
    private final ObjectMapper objectMapper;
    private final UserRepository userRepository;
    private final SocialUserRepository socialUserRepository;
    private final AddressRepository addressRepository;
    private final JwtProvider jwtProvider;
    private final SmsUtil smsUtil;
    private final SocialUnlinkService socialUnlinkService;

    @Value("${solapi.rate-limit.phone-cooldown-seconds}")
    private long phoneCooldownSeconds;

    @Value("${solapi.rate-limit.phone-daily-limit}")
    private long phoneDailyLimit;

    @Value("${solapi.rate-limit.ip-cooldown-seconds}")
    private long ipCooldownSeconds;

    @Value("${solapi.rate-limit.ip-daily-limit}")
    private long ipDailyLimit;

    @Override
    public void sendCode(String phone, String tempSocialId) {
        // 1. 쿠키 검증
        if (!redisTemplate.hasKey("TEMP_SOCIAL_INFO:" + tempSocialId)) {
            throw new CustomException(ErrorCode.INVALID_TEMP_ID);
        }

        // 2. 입력값 검증
        if (phone == null || !phone.matches("^010-?\\d{3,4}-?\\d{4}$")) {
            throw new CustomException(ErrorCode.INVALID_PHONE_FORMAT);
        }

        String normalizedPhone = PhoneNumberUtil.format(phone);

        // 3. Rate Limiting 검증
        checkSmsRateLimit(normalizedPhone, null);

        // 4. 6자리 난수 생성
        try {
            java.security.SecureRandom secureRandom = java.security.SecureRandom.getInstanceStrong();
            int randomInt = secureRandom.nextInt(900000) + 100000;
            String code = String.valueOf(randomInt);

            // Redis 저장 (3분 유효)
            redisTemplate.opsForValue()
                .set("PHONE_AUTH:" + tempSocialId + ":" + normalizedPhone, code,
                    Duration.ofMinutes(3));

            // SMS 발송
            smsUtil.sendOne(normalizedPhone, code);

            // 5. Rate Limiting 카운트 증가
            incrementSmsCount(normalizedPhone, null);
        } catch (java.security.NoSuchAlgorithmException e) {
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR, "인증 번호 생성 중 오류가 발생했습니다.");
        }
    }

    @Override
    public CheckCodeResponseDto checkCode(String phone, String code,
        String tempSocialId) {
        if (phone == null || !phone.matches("^010-?\\d{3,4}-?\\d{4}$")) {
            throw new CustomException(ErrorCode.INVALID_PHONE_FORMAT);
        }
        if (code == null || code.isBlank()) {
            throw new CustomException(ErrorCode.INVALID_CODE, "인증번호를 입력해주세요.");
        }

        String normalizedPhone = PhoneNumberUtil.format(phone);

        // 1. 쿠키 검증
        if (!redisTemplate.hasKey("TEMP_SOCIAL_INFO:" + tempSocialId)) {
            throw new CustomException(ErrorCode.INVALID_TEMP_ID);
        }

        String storedCode = redisTemplate.opsForValue()
            .get("PHONE_AUTH:" + tempSocialId + ":" + normalizedPhone);

        if (storedCode == null) {
            throw new CustomException(ErrorCode.EXPIRED_CODE);
        }

        if (!storedCode.equals(code)) {
            throw new CustomException(ErrorCode.INVALID_CODE);
        }

        // 인증 성공 시 Redis 키 삭제 (재사용 방지)
        redisTemplate.delete("PHONE_AUTH:" + tempSocialId + ":" + normalizedPhone);

        // 인증 완료 플래그 설정 (10분 유효) - 회원가입 완료 시 확인용
        redisTemplate.opsForValue()
            .set("PHONE_VERIFIED_TEMP:" + tempSocialId + ":" + normalizedPhone, "true",
                Duration.ofMinutes(10));

        // 소셜 정보에 휴대폰 번호 업데이트
        String redisKey = "TEMP_SOCIAL_INFO:" + tempSocialId;
        String json = redisTemplate.opsForValue().get(redisKey);
        if (json != null) {
            try {
                OAuth2ResponseDto oAuth2Response = objectMapper.readValue(json,
                    OAuth2ResponseDto.class);
                OAuth2ResponseDto updatedResponse = oAuth2Response.withPhoneNumber(normalizedPhone);
                String updatedJson = objectMapper.writeValueAsString(updatedResponse);
                redisTemplate.opsForValue().set(redisKey, updatedJson, Duration.ofMinutes(30));
            } catch (JsonProcessingException e) {
                throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR);
            }
        }

        // 가입 여부 확인
        boolean isRegistered = true;
        Optional<User> user = userRepository.findByPhoneNumber(normalizedPhone);
        if (user.isEmpty() || user.get().getIsDeleted()) {
            isRegistered = false;
        }
        return new CheckCodeResponseDto(isRegistered);
    }

    @Override
    public SocialInfoResponseDto getSocialInfo(String tempSocialId) {
        String redisKey = "TEMP_SOCIAL_INFO:" + tempSocialId;
        String json = redisTemplate.opsForValue().get(redisKey);

        if (json == null) {
            throw new CustomException(ErrorCode.INVALID_TEMP_ID);
        }

        try {
            OAuth2ResponseDto oAuth2Response = objectMapper.readValue(json,
                OAuth2ResponseDto.class);
            return new SocialInfoResponseDto(
                oAuth2Response.name(),
//                oAuth2Response.email(),
                oAuth2Response.phoneNumber(),
                oAuth2Response.socialProvider(),
                oAuth2Response.socialId());
        } catch (JsonProcessingException e) {
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR);
        }
    }

    @Override
    public SocialCompletionServiceResponseDto socialCompletion(String tempSocialId,
        SocialCompletionRequestDto request) {
        // 1. 쿠키 확인
        String redisKey = "TEMP_SOCIAL_INFO:" + tempSocialId;
        String json = redisTemplate.opsForValue().get(redisKey);

        if (json == null) {
            throw new CustomException(ErrorCode.INVALID_TEMP_ID);
        }

        OAuth2ResponseDto socialInfo;
        try {
            socialInfo = objectMapper.readValue(json, OAuth2ResponseDto.class);
        } catch (JsonProcessingException e) {
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR);
        }

        // 2. 휴대폰 인증 확인
        String verified = redisTemplate.opsForValue()
            .get("PHONE_VERIFIED_TEMP:" + tempSocialId + ":" + PhoneNumberUtil.format(request.phone()));
        if (verified == null) {
            throw new CustomException(ErrorCode.PHONE_NOT_VERIFIED);
        }

        if (request.phone() == null || request.phone().isBlank()) {
            throw new CustomException(ErrorCode.INVALID_PARAMETER, "휴대폰 번호는 필수입니다.");
        }

        // 3. 유저 확인 및 생성/연동
        User user = userRepository.findByPhoneNumber(PhoneNumberUtil.format(request.phone()))
            .orElse(null);

        boolean isCreated = false;

        if (user == null || user.getIsDeleted()) {
            // 신규 가입 (INSERT) 또는 재가입 (RESTORE)
            // 필수 필드 체크
            if (request.nickname() == null || request.nickname().isBlank()) {
                throw new CustomException(ErrorCode.NICKNAME_REQUIRED);
            }
            if (request.name() == null || request.name().isBlank()) {
                throw new CustomException(ErrorCode.NAME_REQUIRED);
            }
            if (request.zipcode() == null || request.zipcode().isBlank()) {
                throw new CustomException(ErrorCode.ZIPCODE_REQUIRED);
            }
            if (request.address() == null || request.address().isBlank()) {
                throw new CustomException(ErrorCode.ADDRESS_REQUIRED);
            }

            // 닉네임 중복 확인
            if (userRepository.existsByNickname(request.nickname())) {
                // 본인의 예전 닉네임인 경우는 허용 (재가입 시)
                boolean isSelf = (user != null && user.getNickname().equals(request.nickname()));
                if (!isSelf) {
                    throw new CustomException(ErrorCode.NICKNAME_ALREADY_EXISTS);
                }
            }

//            // 이메일 결정 (요청 바디 우선 -> 소셜 정보 fallback)
//            String effectiveEmail = (request.email() != null && !request.email().isBlank())
//                ? request.email()
//                : socialInfo.email();
//
//            if (effectiveEmail == null || effectiveEmail.isBlank()) {
//                throw new CustomException(ErrorCode.INVALID_PARAMETER, "이메일 정보가 필요합니다.");
//            }

            if (user == null) {
                user = User.create(/*effectiveEmail, */request.nickname(),
                    PhoneNumberUtil.format(request.phone()));
                userRepository.save(user);
            } else {
                user.restore(/*effectiveEmail, */request.nickname());
                // Dirty Checking에 의해 업데이트되지만 명시적으로 호출
                userRepository.save(user);
                
                // [Address Cleanup] 재가입 시 기존 주소 데이터 삭제 (중복 누적 방지)
                addressRepository.deleteByUser(user);
            }
            isCreated = true;

            // 주소 생성
            Address address = Address.create(
                user,
                request.name(),
                PhoneNumberUtil.format(request.phone()),
                request.zipcode(),
                request.address(),
                request.addressDetail());
            addressRepository.save(address);
        }

        // 4. 소셜 유저 연결 (이미 있지 않은 경우에만)
        if (socialUserRepository.findByProviderIdAndProvider(socialInfo.socialId(),
                socialInfo.socialProvider())
            .isEmpty()) {
            SocialUser socialUser = SocialUser.from(user, socialInfo.socialProvider(),
                socialInfo.socialId());

            // Redis session에 저장된 refreshToken이 있다면 같이 저장
            if (socialInfo.refreshToken() != null) {
                socialUser.update(socialInfo.refreshToken());
            }

            socialUserRepository.save(socialUser);
        }

        // 5. 토큰 생성
        String accessToken = jwtProvider.createAccessToken(user.getId(),
            user.getRole().getAuthority());
        String refreshToken = jwtProvider.createRefreshToken(user.getId());

        // 6. Refresh Token Redis 저장 (RT:{userId} -> token, TTL 14일)
        redisTemplate.opsForValue().set("RT:" + user.getId(), refreshToken, Duration.ofDays(14));

        // 7. Redis 정리
        redisTemplate.delete(redisKey);
        redisTemplate.delete(
            "PHONE_VERIFIED_TEMP:" + tempSocialId + ":" + PhoneNumberUtil.format(request.phone()));

        return new SocialCompletionServiceResponseDto(accessToken, refreshToken, user.getId(),
            user.getNickname(),
            isCreated);
    }

    @Override
    public RefreshServiceResponseDto refresh(String refreshToken) {
        // 1. Refresh Token 자체 검증 (서명, 만료 등)
        if (!jwtProvider.validateToken(refreshToken)) {
            throw new CustomException(ErrorCode.INVALID_TOKEN);
        }

        // 2. Redis에 저장된 토큰과 비교 (Security)
        Long userId = jwtProvider.getUserId(refreshToken);
        String savedToken = redisTemplate.opsForValue().get("RT:" + userId);

        if (savedToken == null || !savedToken.equals(refreshToken)) {
            throw new CustomException(ErrorCode.REFRESH_TOKEN_NOT_FOUND);
        }

        // 3. 유저 정보 추출 및 가입 확인
        User user = userRepository.findById(userId)
            .orElseThrow(
                () -> new CustomException(ErrorCode.USER_NOT_FOUND));

        // 4. 새로운 Access Token & Refresh Token 생성 (RTR 적용)
        String newAccessToken = jwtProvider.createAccessToken(user.getId(),
            user.getRole().getAuthority());
        String newRefreshToken = jwtProvider.createRefreshToken(user.getId());

        // 5. Redis 갱신 (기존 RT 덮어쓰기)
        redisTemplate.opsForValue().set("RT:" + user.getId(), newRefreshToken, Duration.ofDays(14));

        return new RefreshServiceResponseDto(newAccessToken, newRefreshToken);
    }

    @Override
    public void unlinkSocialAccount(User user) {
        // 1. Kakao 언링크
        socialUserRepository.findByUserIdAndProvider(user.getId(), SocialProvider.KAKAO)
            .ifPresent(socialUser -> {
                socialUnlinkService.unlinkKakao(socialUser.getProviderId(),
                    socialUser.getRefreshToken());
                socialUserRepository.delete(socialUser);
            });

        // 2. Google 언링크
        socialUserRepository.findByUserIdAndProvider(user.getId(), SocialProvider.GOOGLE)
            .ifPresent(socialUser -> {
                socialUnlinkService.unlinkGoogle(socialUser.getRefreshToken());
                socialUserRepository.delete(socialUser);
            });

        // 3. Naver 언링크
        socialUserRepository.findByUserIdAndProvider(user.getId(), SocialProvider.NAVER)
            .ifPresent(socialUser -> {
                socialUnlinkService.unlinkNaver(socialUser.getRefreshToken());
                socialUserRepository.delete(socialUser);
            });

        // 4. 서비스 내부 Refresh Token 삭제
        redisTemplate.delete("RT:" + user.getId());
    }

    /**
     * SMS Rate Limiting 검증
     * @param phone 정규화된 휴대폰 번호
     * @param ip 클라이언트 IP (현재는 null, 향후 Controller에서 전달)
     */
    private void checkSmsRateLimit(String phone, String ip) {
        // 1. 휴대폰 번호 쿨다운 체크 (1분)
        String phoneCooldownKey = "SMS_COOLDOWN:PHONE:" + phone;
        if (Boolean.TRUE.equals(redisTemplate.hasKey(phoneCooldownKey))) {
            throw new CustomException(ErrorCode.SMS_COOLDOWN);
        }

        // 2. 휴대폰 번호 일일 제한 체크 (5회)
        String phoneDailyKey = "SMS_DAILY:PHONE:" + phone;
        String phoneCount = redisTemplate.opsForValue().get(phoneDailyKey);
        if (phoneCount != null && Long.parseLong(phoneCount) >= phoneDailyLimit) {
            throw new CustomException(ErrorCode.SMS_DAILY_LIMIT_EXCEEDED);
        }

        // 3. IP 쿨다운 체크 (3초) - IP가 전달되면 활성화
        if (ip != null) {
            String ipCooldownKey = "SMS_COOLDOWN:IP:" + ip;
            if (Boolean.TRUE.equals(redisTemplate.hasKey(ipCooldownKey))) {
                throw new CustomException(ErrorCode.SMS_COOLDOWN);
            }

            // 4. IP 일일 제한 체크 (50회 기본, 환경변수로 조정 가능)
            String ipDailyKey = "SMS_DAILY:IP:" + ip;
            String ipCount = redisTemplate.opsForValue().get(ipDailyKey);
            if (ipCount != null && Long.parseLong(ipCount) >= ipDailyLimit) {
                throw new CustomException(ErrorCode.SMS_DAILY_LIMIT_EXCEEDED);
            }
        }
    }

    /**
     * SMS 발송 성공 시 Rate Limiting 카운트 증가
     * @param phone 정규화된 휴대폰 번호
     * @param ip 클라이언트 IP (현재는 null, 향후 Controller에서 전달)
     */
    private void incrementSmsCount(String phone, String ip) {
        // 1. 휴대폰 번호 쿨다운 설정 (1분)
        String phoneCooldownKey = "SMS_COOLDOWN:PHONE:" + phone;
        redisTemplate.opsForValue().set(phoneCooldownKey, "1", Duration.ofSeconds(phoneCooldownSeconds));

        // 2. 휴대폰 번호 일일 카운트 증가
        String phoneDailyKey = "SMS_DAILY:PHONE:" + phone;
        Long phoneCount = redisTemplate.opsForValue().increment(phoneDailyKey);
        if (phoneCount != null && phoneCount == 1) {
            redisTemplate.expire(phoneDailyKey, Duration.ofDays(1));
        }

        // 3. IP 쿨다운 설정 (3초) - IP가 전달되면 활성화
        if (ip != null) {
            String ipCooldownKey = "SMS_COOLDOWN:IP:" + ip;
            redisTemplate.opsForValue().set(ipCooldownKey, "1", Duration.ofSeconds(ipCooldownSeconds));

            // 4. IP 일일 카운트 증가
            String ipDailyKey = "SMS_DAILY:IP:" + ip;
            Long ipCount = redisTemplate.opsForValue().increment(ipDailyKey);
            if (ipCount != null && ipCount == 1) {
                redisTemplate.expire(ipDailyKey, Duration.ofDays(1));
            }
        }
    }
}
