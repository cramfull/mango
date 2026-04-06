package com.mango.auction.bid.dto.request;

import com.mango.auction.common.validation.PatternType;
import com.mango.auction.common.validation.ValidationType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record DeliveryUpdateRequestDto (
    @NotNull(message = "택배사명은 필수입니다.")
    @PatternType(type= ValidationType.NO_SYMBOL)
    @Size(max = 20, message = "택배사명은 20자 이내여야 합니다.")
    String courier,

    @NotNull(message = "운송장 번호는 필수입니다.")
    @PatternType(type = ValidationType.NUMBER)
    @Size(max = 20, message = "운송장 번호는 20자 이내여야 합니다.")
    String trackingNumber
){
}
