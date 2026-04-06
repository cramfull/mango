package com.mango.auction.balance.dto.response;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.mango.auction.balance.entity.PaymentMethod;
import com.mango.auction.balance.entity.PaymentStatus;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
//토스 응답중에서 서비스에 사용하는 값만 사용, dto에 없는 필드 무시
@JsonIgnoreProperties(ignoreUnknown = true)
public class TossPaymentResponse {
    private String paymentKey;
    private String orderId;
    private String orderName;
    private PaymentMethod method;
    private PaymentStatus status;
    private Long totalAmount;
    private String approvedAt;


}
