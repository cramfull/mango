package com.mango.core.auth.handler;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mango.core.auth.dto.response.OAuth2ResponseDto;
import com.mango.core.auth.jwt.JwtProvider;
import com.mango.core.auth.util.CookieUtil;
import com.mango.core.user.entity.SocialUser;
import com.mango.core.auth.repository.RedisOAuth2AuthorizationRequestRepository;
import com.mango.core.user.repository.SocialUserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizedClientRepository;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CustomOAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    @Value("${client.url}")
    private String clientUrl;

    @Value("${client.redirect.signup}")
    private String signupRedirectPath;

    @Value("${client.redirect.login-success}")
    private String loginSuccessRedirectPath;

    private final JwtProvider jwtProvider;
    private final SocialUserRepository socialUserRepository;
    private final RedisTemplate<String, String> redisTemplate;
    private final ObjectMapper objectMapper;
    private final OAuth2AuthorizedClientRepository oAuth2AuthorizedClientRepository;
    private final CookieUtil cookieUtil;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
        Authentication authentication) throws IOException {

        OAuth2AuthenticationToken token = (OAuth2AuthenticationToken) authentication;

        OAuth2AuthorizedClient client = oAuth2AuthorizedClientRepository.loadAuthorizedClient(
            token.getAuthorizedClientRegistrationId(),
            token,
            request);

        String socialRefreshToken = null;
        if (client.getRefreshToken() != null) {
            socialRefreshToken = client.getRefreshToken().getTokenValue();
        }

        String registrationId = token.getAuthorizedClientRegistrationId();
        OAuth2User oAuth2User = token.getPrincipal();

        OAuth2ResponseDto oAuth2Response = OAuth2ResponseDto.from(registrationId,
            oAuth2User.getAttributes());

        Optional<SocialUser> socialUserOptional = socialUserRepository.findByProviderIdAndProvider(
            oAuth2Response.socialId(), oAuth2Response.socialProvider());

        if (socialUserOptional.isPresent()) {
            SocialUser socialUser = socialUserOptional.get();

            socialUser.update(socialRefreshToken);
            socialUserRepository.save(socialUser);

            String refreshToken = jwtProvider.createRefreshToken(socialUser.getUser().getId());

            // 기존 세션 쿠키 삭제
            cookieUtil.deleteCookie(request, response, "temp_social_id");
            cookieUtil.deleteCookie(request, response,
                RedisOAuth2AuthorizationRequestRepository.OAUTH2_AUTHORIZATION_REQUEST_COOKIE_NAME);

            // Refresh Token Redis 저장
            redisTemplate.opsForValue().set("RT:" + socialUser.getUser().getId(), refreshToken,
                Duration.ofDays(14));

            cookieUtil.addCookie(response, "refreshToken", refreshToken, 1209600,
                true, "/core/api/v1/auth"); // 14일

            response.sendRedirect(clientUrl + loginSuccessRedirectPath);
        } else {
            String tempSocialId = UUID.randomUUID().toString();
            String redisKey = "TEMP_SOCIAL_INFO:" + tempSocialId;

            // [NEW] 기존 OAuth2 요청 쿠키 삭제
            cookieUtil.deleteCookie(request, response,
                RedisOAuth2AuthorizationRequestRepository.OAUTH2_AUTHORIZATION_REQUEST_COOKIE_NAME);

            OAuth2ResponseDto responseDtoWithToken = oAuth2Response.withRefreshToken(
                socialRefreshToken);

            redisTemplate.opsForValue()
                .set(redisKey, objectMapper.writeValueAsString(responseDtoWithToken),
                    Duration.ofMinutes(30));

            cookieUtil.addCookie(response, "temp_social_id", tempSocialId, 600); // 10분

            response.sendRedirect(clientUrl + signupRedirectPath);
        }
    }
}
