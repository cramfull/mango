package com.mango.auction.balance.client;

import com.mango.auction.balance.dto.request.ChargeConfirmRequestDto;
import com.mango.auction.balance.dto.response.TossPaymentResponse;
import com.mango.auction.balance.entity.PaymentStatus;
import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Slf4j
@Component
@RequiredArgsConstructor
public class TossPaymentClient {

    private final RestClient tossRestClient;

    @Value("${toss.secret-key}")
    private String secretKey;

    @Value("${toss.url.path.confirm}")
    private String tossPaymentConfirmUrl;

    public TossPaymentResponse confirm(ChargeConfirmRequestDto chargeConfirmRequestDto) {
        // Basic Header 설정
        Base64.Encoder encoder = Base64.getEncoder();
        byte[] encodedBytes = encoder.encode((secretKey + ":").getBytes(StandardCharsets.UTF_8));
        String authorizations = "Basic " + new String(encodedBytes);

        // 승인 API 호출
        return tossRestClient.post()
            .uri(tossPaymentConfirmUrl) // BaseURL 뒤에 붙는 경로
            .header(HttpHeaders.AUTHORIZATION, authorizations)
            .body(chargeConfirmRequestDto)
            .retrieve()
            // 4-1. 4xx 에러 핸들링
            .onStatus(HttpStatusCode::is4xxClientError, (request, response) -> {
                // response.getBody()로 상세 에러 메시지 파싱 가능
                log.error("[TOSS 4xx 오류] 상태코드: {}", response.getStatusCode());
                throw new CustomException(ErrorCode.PAYMENT_ABORTED);
            })
            // 4-2. 5xx 에러 핸들링
            .onStatus(HttpStatusCode::is5xxServerError, (request, response) -> {
                log.error("[TOSS 5xx 서버 오류] 상태코드: {}", response.getStatusCode());
                throw new CustomException(ErrorCode.PAYMENT_UNSPECIFIED_ERROR);
            })
            .body(TossPaymentResponse.class);
    }
}