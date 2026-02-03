package com.mango.core.auth.repository;

import com.mango.core.auth.util.CookieUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.oauth2.client.web.AuthorizationRequestRepository;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class RedisOAuth2AuthorizationRequestRepository implements
    AuthorizationRequestRepository<OAuth2AuthorizationRequest> {

    public static final String OAUTH2_AUTHORIZATION_REQUEST_COOKIE_NAME = "oauth2_auth_request_id";
    private static final String REDIS_KEY_PREFIX = "OAUTH2_AUTH_REQUEST:";
    private static final int COOKIE_EXPIRE_SECONDS = 180;

    private final RedisTemplate<String, String> redisTemplate;
    private final CookieUtil cookieUtil;

    @Override
    public OAuth2AuthorizationRequest loadAuthorizationRequest(HttpServletRequest request) {
        return cookieUtil.getCookie(request, OAUTH2_AUTHORIZATION_REQUEST_COOKIE_NAME)
            .map(cookie -> {
                String redisKey = REDIS_KEY_PREFIX + cookie.getValue();
                String serialized = redisTemplate.opsForValue().get(redisKey);
                if (serialized == null) {
                    return null;
                }
                return deserialize(serialized);
            })
            .orElse(null);
    }

    @Override
    public void saveAuthorizationRequest(OAuth2AuthorizationRequest authorizationRequest,
        HttpServletRequest request, HttpServletResponse response) {
        if (authorizationRequest == null) {
            removeAuthorizationRequest(request, response);
            return;
        }

        String id = UUID.randomUUID().toString();
        String redisKey = REDIS_KEY_PREFIX + id;

        redisTemplate.opsForValue()
            .set(redisKey, serialize(authorizationRequest), Duration.ofSeconds(COOKIE_EXPIRE_SECONDS));

        cookieUtil.addCookie(response, OAUTH2_AUTHORIZATION_REQUEST_COOKIE_NAME,
            id, COOKIE_EXPIRE_SECONDS);
    }

    @Override
    public OAuth2AuthorizationRequest removeAuthorizationRequest(HttpServletRequest request,
        HttpServletResponse response) {
        OAuth2AuthorizationRequest authorizationRequest = this.loadAuthorizationRequest(request);

        cookieUtil.getCookie(request, OAUTH2_AUTHORIZATION_REQUEST_COOKIE_NAME)
            .ifPresent(cookie -> {
                String redisKey = REDIS_KEY_PREFIX + cookie.getValue();
                redisTemplate.delete(redisKey);
                cookieUtil.deleteCookie(request, response, OAUTH2_AUTHORIZATION_REQUEST_COOKIE_NAME);
            });

        return authorizationRequest;
    }

    private String serialize(OAuth2AuthorizationRequest authorizationRequest) {
        return cookieUtil.serialize(authorizationRequest);
    }

    private OAuth2AuthorizationRequest deserialize(String value) {
        return (OAuth2AuthorizationRequest) org.springframework.util.SerializationUtils.deserialize(
            java.util.Base64.getUrlDecoder().decode(value));
    }
}
