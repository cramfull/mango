package com.mango.core.auth.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mango.core.auth.dto.response.KakaoTokenResponseDto;
import com.mango.core.auth.dto.response.NaverTokenResponseDto;
import com.mango.core.auth.dto.response.NaverUnlinkResponseDto;
import com.mango.core.auth.service.SocialUnlinkService;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;

@Slf4j
@Service
@RequiredArgsConstructor
public class SocialUnlinkServiceImpl implements SocialUnlinkService {

    @Value("${spring.security.oauth2.client.registration.naver.client-id}")
    private String naverClientId;

    @Value("${spring.security.oauth2.client.registration.naver.client-secret}")
    private String naverClientSecret;

    @Value("${spring.security.oauth2.client.registration.kakao.client-id}")
    private String kakaoClientId;

    @Value("${spring.security.oauth2.client.registration.kakao.client-secret}")
    private String kakaoClientSecret;

    private final ObjectMapper objectMapper;
    private final RestClient restClient = RestClient.create();

    @Override
    public void unlinkKakao(String socialId, String refreshToken) {
        String accessToken = getKakaoAccessToken(refreshToken);

        String response;
        try {
            response = restClient.post()
                .uri("https://kapi.kakao.com/v1/user/unlink")
                .header("Authorization", "Bearer " + accessToken)
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .retrieve()
                .body(String.class);
        } catch (Exception e) {
            log.error("카카오 연동 해제 중 오류 발생", e);
            throw new CustomException(ErrorCode.SOCIAL_UNLINK_FAILED, "카카오 연동 해제 실패");
        }

        if (response == null || !response.contains(socialId)) {
            log.error("카카오 연동 해제 실패 - 응답: {}", response);
            throw new CustomException(ErrorCode.SOCIAL_UNLINK_FAILED, "카카오 API 응답 ID 불일치");
        }
        log.info("카카오 연동 해제 상세 응답: {}", response);
        log.info("카카오 연동 해제 성공: {}", socialId);
    }

    @Override
    public void unlinkGoogle(String refreshToken) {
        if (refreshToken == null) {
            return;
        }

        try {
            MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
            body.add("token", refreshToken);

            restClient.post()
                .uri("https://oauth2.googleapis.com/revoke")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(body)
                .retrieve()
                .toBodilessEntity();
            log.info("구글 연동 해제 성공");
        } catch (Exception e) {
            log.error("구글 연동 해제 중 오류 발생", e);
            throw new CustomException(ErrorCode.SOCIAL_UNLINK_FAILED, "구글 연동 해제 실패");
        }
    }

    @Override
    public void unlinkNaver(String refreshToken) {
        String accessToken = getNaverAccessToken(refreshToken);

        String responseString;
        NaverUnlinkResponseDto response;
        try {
            responseString = restClient.get()
                .uri(uriBuilder -> uriBuilder
                    .scheme("https")
                    .host("nid.naver.com")
                    .path("/oauth2.0/token")
                    .queryParam("grant_type", "delete")
                    .queryParam("client_id", naverClientId)
                    .queryParam("client_secret", naverClientSecret)
                    .queryParam("access_token", accessToken)
                    .build())
                .retrieve()
                .body(String.class);

            log.info("네이버 연동 해제 상세 응답: {}", responseString);

            if (responseString != null) {
                response = objectMapper.readValue(responseString, NaverUnlinkResponseDto.class);
            } else {
                response = null;
            }

        } catch (Exception e) {
            log.error("네이버 연동 해제 중 오류 발생", e);
            throw new CustomException(ErrorCode.SOCIAL_UNLINK_FAILED, "네이버 연동 해제 실패");
        }

        if (response == null || !"success".equalsIgnoreCase(response.result())) {
            log.error("네이버 연동 해제 실패 - 응답: {}", response);
            throw new CustomException(ErrorCode.SOCIAL_UNLINK_FAILED, "네이버 API 응답 실패");
        }

        log.info("네이버 연동 해제 성공");
    }

    private String getKakaoAccessToken(String refreshToken) {
        try {
            MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
            body.add("grant_type", "refresh_token");
            body.add("client_id", kakaoClientId);
            body.add("client_secret", kakaoClientSecret);
            body.add("refresh_token", refreshToken);

            String responseString = restClient.post()
                .uri("https://kauth.kakao.com/oauth/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(body)
                .retrieve()
                .body(String.class);

            log.info("카카오 토큰 갱신 상세 응답: {}", responseString);

            KakaoTokenResponseDto response = null;
            if (responseString != null) {
                response = objectMapper.readValue(responseString, KakaoTokenResponseDto.class);
            }

            return response != null ? response.accessToken() : null;
        } catch (Exception e) {
            log.error("카카오 토큰 갱신 실패", e);
            throw new CustomException(ErrorCode.SOCIAL_UNLINK_FAILED, "카카오 토큰 갱신 실패");
        }
    }

    private String getNaverAccessToken(String refreshToken) {
        try {
            String responseString = restClient.get()
                .uri(uriBuilder -> uriBuilder
                    .scheme("https")
                    .host("nid.naver.com")
                    .path("/oauth2.0/token")
                    .queryParam("grant_type", "refresh_token")
                    .queryParam("client_id", naverClientId)
                    .queryParam("client_secret", naverClientSecret)
                    .queryParam("refresh_token", refreshToken)
                    .build())
                .retrieve()
                .body(String.class);

            log.info("네이버 토큰 갱신 상세 응답: {}", responseString);

            NaverTokenResponseDto response = null;
            if (responseString != null) {
                response = objectMapper.readValue(responseString, NaverTokenResponseDto.class);
            }

            return response != null ? response.accessToken() : null;
        } catch (Exception e) {
            log.error("네이버 토큰 갱신 실패", e);
            throw new CustomException(ErrorCode.SOCIAL_UNLINK_FAILED, "네이버 토큰 갱신 실패");
        }
    }
}
