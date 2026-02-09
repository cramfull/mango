package com.mango.core.auth.controller;

import com.mango.core.auth.jwt.JwtProvider;
import com.mango.core.user.entity.User;
import com.mango.core.user.repository.UserRepository;
import java.util.HashMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
// @Profile("local")
@RequiredArgsConstructor
public class DevAuthController {

    private final JwtProvider jwtProvider;
    private final UserRepository userRepository;

    @GetMapping("/test-login")
    public ResponseEntity<?> devLogin(@RequestParam Long id) {
        System.out.println("devLogin");

        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("테스트 유저가 없습니다. DB에 먼저 넣으세요."));

        String accessToken = jwtProvider.createAccessToken(user.getId(),
            user.getRole().getAuthority());
        String refreshToken = jwtProvider.createRefreshToken(user.getId());

        ResponseCookie cookie = ResponseCookie.from("refreshToken", refreshToken)
            .path("/")
            .httpOnly(true)
            .secure(false)
            .build();

        Map<String, Object> responseBody = new HashMap<>();
        responseBody.put("accessToken", accessToken);
        responseBody.put("message", "개발용 프리패스 로그인 성공");

        return ResponseEntity.ok()
            .header(HttpHeaders.SET_COOKIE, cookie.toString())
            .body(responseBody);
    }
}