package com.mango.auction.balance.dto.request;

import com.mango.auction.common.validation.PatternType;
import com.mango.auction.common.validation.ValidationType;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;
import org.hibernate.validator.constraints.Range;

public record ChargeConfirmRequestDto (

    @NotNull(message = "주문 아이디는 필수입니다.")
    UUID orderId,
    @NotNull(message = "주문 승인 키는 필수입니다.")
    String paymentKey,

    @NotNull(message = "주문 금액은 필수입니다.")
    @PatternType(type = ValidationType.NUMBER)
    @Range(min = 1000, max = 2000000, message = "충전 금액은 1,000원 ~ 200만원 사이여야 합니다.")
    Long amount
){

}

