package com.mango.core.auth.dto.response;

import com.mango.core.common.util.PhoneNumberUtil;
import com.mango.core.user.entity.SocialProvider;
import java.util.Map;

public record OAuth2ResponseDto(
    Map<String, Object> attributes,
    String nameAttributeKey,
    String name,
//    String email,
    String phoneNumber,
    SocialProvider socialProvider,
    String socialId,
    String refreshToken) {

    public static OAuth2ResponseDto from(String registrationId,
        Map<String, Object> attributes) {
        if ("naver".equals(registrationId)) {
            return fromNaver(attributes);
        }
        if ("kakao".equals(registrationId)) {
            return fromKakao(attributes);
        }
        return fromGoogle(attributes);
    }

    private static OAuth2ResponseDto fromGoogle(Map<String, Object> attributes) {
        return new OAuth2ResponseDto(
            attributes,
            "sub",
            (String) attributes.get("name"),
//            (String) attributes.get("email"),
            null,
            SocialProvider.GOOGLE,
            (String) attributes.get("sub"),
            null);
    }

    @SuppressWarnings("unchecked")
    private static OAuth2ResponseDto fromNaver(Map<String, Object> attributes) {
        // 1. 초기 로그인 시: 네이버 API 응답은 "response" 키 안에 유저 정보를 감싸서 보냄
        Map<String, Object> response = (Map<String, Object>) attributes.get("response");

        // 2. 이미 처리된 Principal(세션/컨텍스트)에서 올 때: CustomOAuth2UserService에서 이미 껍데기를 벗겨서
        // 저장했으므로, attributes 자체가 유저 정보임
        if (response == null) {
            response = attributes;
        }

        return new OAuth2ResponseDto(
            response,
            "id",
            (String) response.get("name"),
//            (String) response.get("email"),
            PhoneNumberUtil.format((String) response.get("mobile")),
            SocialProvider.NAVER,
            (String) response.get("id"),
            null);
    }

    @SuppressWarnings("unchecked")
    private static OAuth2ResponseDto fromKakao(Map<String, Object> attributes) {
        Map<String, Object> kakaoAccount = (Map<String, Object>) attributes.get("kakao_account");

        String nickname = "guest";
//        String email = null;
        String phoneNumber = null;
        if (kakaoAccount != null) {
            Map<String, Object> profile = (Map<String, Object>) kakaoAccount.get("profile");
            if (profile != null && profile.get("nickname") != null) {
                nickname = (String) profile.get("nickname");
            }
//            email = (String) kakaoAccount.get("email");
            phoneNumber = PhoneNumberUtil.format((String) kakaoAccount.get("phone_number"));
        }

        return new OAuth2ResponseDto(
            attributes,
            "id",
            nickname,
//            email,
            phoneNumber,
            SocialProvider.KAKAO,
            String.valueOf(attributes.get("id")),
            null);
    }

    public OAuth2ResponseDto withRefreshToken(String refreshToken) {
        return new OAuth2ResponseDto(
            attributes(),
            nameAttributeKey(),
            name(),
//            email(),
            phoneNumber(),
            socialProvider(),
            socialId(),
            refreshToken);
    }

    public OAuth2ResponseDto withPhoneNumber(String phoneNumber) {
        return new OAuth2ResponseDto(
            attributes(),
            nameAttributeKey(),
            name(),
//            email(),
            phoneNumber,
            socialProvider(),
            socialId(),
            refreshToken());
    }
}
