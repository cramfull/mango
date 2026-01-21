package com.mango.core.auth.controller;

import com.mango.core.auth.dto.request.CheckCodeRequestDto;
import com.mango.core.auth.dto.request.SendCodeRequestDto;
import com.mango.core.auth.dto.request.SocialCompletionRequestDto;
import com.mango.core.auth.dto.response.CheckCodeResponseDto;
import com.mango.core.auth.dto.response.RefreshServiceResponseDto;
import com.mango.core.auth.dto.response.SocialCompletionResponseDto;
import com.mango.core.auth.dto.response.SocialCompletionServiceResponseDto;
import com.mango.core.auth.dto.response.SocialInfoResponseDto;
import com.mango.core.auth.dto.response.TokenResponseDto;
import com.mango.core.auth.service.AuthService;
import com.mango.core.auth.util.CookieUtil;
import com.mango.core.common.dto.BaseResponse;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.net.URI;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/send-code")
    public ResponseEntity<BaseResponse<Void>> sendCode(
        @RequestBody SendCodeRequestDto request,
        @CookieValue("SOCIAL_SESSION") String sessionId) {
        authService.sendCode(request.phone(), sessionId);
        return ResponseEntity.ok(BaseResponse.success("인증번호가 발송되었습니다. 3분 안에 입력해주세요."));
    }

    @PostMapping("/check-code")
    public ResponseEntity<BaseResponse<CheckCodeResponseDto>> checkCode(
        @RequestBody CheckCodeRequestDto request,
        @CookieValue("SOCIAL_SESSION") String sessionId) {
        CheckCodeResponseDto response = authService.checkCode(request.phone(), request.code(),
            sessionId);
        return ResponseEntity.ok(BaseResponse.success("휴대폰 인증이 완료되었습니다.", response));
    }

    @GetMapping("/social-info")
    public ResponseEntity<BaseResponse<SocialInfoResponseDto>> getSocialInfo(
        @CookieValue("SOCIAL_SESSION") String sessionId) {
        SocialInfoResponseDto socialInfo = authService.getSocialInfo(sessionId);
        return ResponseEntity.ok(BaseResponse.success("소셜 정보를 조회했습니다.", socialInfo));
    }

    @PostMapping("/social-completion")
    public ResponseEntity<BaseResponse<SocialCompletionResponseDto>> socialCompletion(
        @CookieValue("SOCIAL_SESSION") String sessionId,
        @RequestBody SocialCompletionRequestDto request,
        HttpServletRequest httpRequest,
        HttpServletResponse httpResponse) {
        SocialCompletionServiceResponseDto result = authService.socialCompletion(sessionId,
            request);

        CookieUtil.deleteCookie(httpRequest, httpResponse, "SOCIAL_SESSION");

        // RefreshToken만 Cookie로 전달
        CookieUtil.addCookie(httpResponse, "refreshToken", result.refreshToken(), 1209600, true,
            "/api/v1/auth/refresh"); // 14일
        SocialCompletionResponseDto responseBody = new SocialCompletionResponseDto(
            result.accessToken(),
            result.userId(), result.nickname());

        if (result.isCreated()) {
            URI location = ServletUriComponentsBuilder
                .fromCurrentContextPath()
                .path("/api/v1/users/{id}")
                .buildAndExpand(result.userId())
                .toUri();
            return ResponseEntity.created(location)
                .body(BaseResponse.success("회원가입이 완료되었습니다.", responseBody));
        }

        return ResponseEntity.ok(BaseResponse.success("로그인되었습니다.", responseBody));
    }

    @PostMapping("/refresh")
    public ResponseEntity<BaseResponse<TokenResponseDto>> refresh(
        @CookieValue(value = "refreshToken", required = false) String refreshToken,
        HttpServletResponse httpResponse) {
        if (refreshToken == null) {
            throw new CustomException(ErrorCode.EMPTY_TOKEN);
        }

        RefreshServiceResponseDto result = authService.refresh(refreshToken);

        // RTR: 새로운 Refresh Token을 쿠키로 재설정
        CookieUtil.addCookie(httpResponse, "refreshToken", result.refreshToken(), 1209600, true,
            "/api/v1/auth/refresh");

        return ResponseEntity.ok(
            BaseResponse.success("토큰이 재발급되었습니다.", new TokenResponseDto(result.accessToken())));
    }
}
