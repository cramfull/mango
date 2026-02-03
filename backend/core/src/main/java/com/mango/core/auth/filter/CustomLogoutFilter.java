package com.mango.core.auth.filter;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mango.core.auth.jwt.JwtProvider;
import com.mango.core.auth.util.CookieUtil;
import com.mango.core.common.dto.BaseResponse;
import com.mango.core.common.exception.ErrorCode;
import io.jsonwebtoken.ExpiredJwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.MediaType;
import org.springframework.web.filter.GenericFilterBean;

@RequiredArgsConstructor
public class CustomLogoutFilter extends GenericFilterBean {

    private final JwtProvider jwtProvider;
    private final RedisTemplate<String, String> redisTemplate;
    private final ObjectMapper objectMapper;
    private final CookieUtil cookieUtil;

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
        throws IOException, ServletException {
        doFilter((HttpServletRequest) request, (HttpServletResponse) response, chain);
    }

    private void doFilter(HttpServletRequest request, HttpServletResponse response,
        FilterChain filterChain)
        throws IOException, ServletException {

        // path and method verify
        String requestUri = request.getRequestURI();
        if (!requestUri.matches("^/api/v1/auth/logout$")) {
            filterChain.doFilter(request, response);
            return;
        }
        String requestMethod = request.getMethod();
        if (!requestMethod.equals("POST")) {
            filterChain.doFilter(request, response);
            return;
        }

        // get refresh token
        String refresh = null;
        Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if (cookie.getName().equals("refreshToken")) {
                    refresh = cookie.getValue();
                }
            }
        }

        // refresh null check
        if (refresh == null) {
            sendErrorResponse(response, HttpServletResponse.SC_BAD_REQUEST, ErrorCode.EMPTY_TOKEN);
            return;
        }

        // expired check
        try {
            if (!jwtProvider.validateToken(refresh)) {
                sendErrorResponse(response, HttpServletResponse.SC_UNAUTHORIZED,
                    ErrorCode.INVALID_TOKEN);
                return;
            }
        } catch (ExpiredJwtException e) {
            sendErrorResponse(response, HttpServletResponse.SC_UNAUTHORIZED,
                ErrorCode.INVALID_TOKEN);
            return;
        }

        // get userId from token
        Long userId = jwtProvider.getUserId(refresh);

        // Redis DB에 저장되어 있는지 확인
        String redisKey = "RT:" + userId;
        String savedToken = redisTemplate.opsForValue().get(redisKey);

        if (savedToken == null) {
            sendErrorResponse(response, HttpServletResponse.SC_NOT_FOUND,
                ErrorCode.REFRESH_TOKEN_NOT_FOUND);
            return;
        }

        // 토큰 일치 여부 확인 (Security)
        if (!savedToken.equals(refresh)) {
            sendErrorResponse(response, HttpServletResponse.SC_UNAUTHORIZED,
                ErrorCode.INVALID_TOKEN);
            return;
        }

        // 로그아웃 진행
        // Refresh 토큰 Redis에서 제거
        redisTemplate.delete(redisKey);

        // Refresh 토큰 Cookie 값 0
        cookieUtil.addCookie(response, "refreshToken", null, 0, true, "/core/api/v1/auth");

        response.setStatus(HttpServletResponse.SC_OK);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        objectMapper.writeValue(response.getWriter(),
            BaseResponse.success("로그아웃 되었습니다.", java.util.Map.of()));
    }

    private void sendErrorResponse(HttpServletResponse response, int status, ErrorCode errorCode)
        throws IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        objectMapper.writeValue(response.getWriter(),
            BaseResponse.fail(errorCode.name(), errorCode.getMessage()));
    }
}
