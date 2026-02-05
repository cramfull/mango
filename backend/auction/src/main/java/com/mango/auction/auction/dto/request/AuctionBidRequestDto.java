package com.mango.auction.auction.dto.request;

import com.mango.auction.auction.dto.response.AuctionBidResponseDto;
import com.mango.auction.auction.validation.PriceUnit;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import org.hibernate.validator.constraints.Range;

public record AuctionBidRequestDto (
    @NotNull(message = "입찰가는 필수입니다.")
    @Range(min = 0, max = 10000000, message = "입찰가는 0원 ~ 1,000만원 사이여야 합니다.")
    Long requestPrice,

    @NotNull(message = "주소지 정보는 필수입니다.")
    Long addressId
) {

}
