package com.mango.auction.balance.dto.request;

import com.mango.auction.common.validation.PatternType;
import com.mango.auction.common.validation.ValidationType;
import jakarta.validation.constraints.NotNull;
import org.hibernate.validator.constraints.Range;

public record ChargeRequestDto(
    @NotNull(message = "충전 금액은 필수입니다.")
    @PatternType(type = ValidationType.NUMBER)
    @Range(min = 1000, max = 2000000, message = "충전 금액은 1,000원 ~ 200만원 사이여야 합니다.")
    Long amount
){

}
