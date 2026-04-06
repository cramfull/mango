package com.mango.auction.auction.dto.request;

import com.mango.auction.auction.validation.FutureMinutes;
import com.mango.auction.auction.validation.MaxDateFromNow;
import com.mango.auction.auction.validation.PriceUnit;
import com.mango.auction.auction.validation.ValidAuctionPrice;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import lombok.Getter;
import org.hibernate.validator.constraints.Range;

@ValidAuctionPrice
public record AuctionUpdateRequestDto(

    @NotNull(message = "카테고리 아이디는 필수입니다.")
    Long categoryId,

    @NotBlank(message = "제목은 필수입니다.")
    @Size(max=30, message = "제목은 30자 이내여야 합니다.")
    String title,

    @NotBlank(message = "내용은 필수입니다.")
    @Size(max = 800, message = "내용은 800자 이내여야 합니다.")
    String description,

    @NotNull(message = "시작가는 필수입니다.")
    @PriceUnit(unit = 10, message = "금액은 10원 단위여야 합니다.")
    @Range(min = 1000, max = 10000000, message = "시작가는 1,000원 ~ 1,000만원 사이여야 합니다.")
    Long startPrice,

    @NotNull(message = "종료가는 필수입니다.")
    @PriceUnit(unit = 10, message = "금액은 10원 단위여야 합니다.")
    @Range(min = 0, max = 9000000, message = "종료가는 0원 ~ 900만원 사이여야 합니다.")
    Long minPrice,

    @NotNull(message = "경매 시작 시간은 필수입니다.")
    @MaxDateFromNow(days = 90, message = "경매 시작 기간은 3개월 이내만 가능합니다.")
    @FutureMinutes(min = 2, message = "경매 시작 시간은 현재 시간 기준 최소 2분 이후부터 가능합니다.")
    LocalDateTime startAt,

    @NotNull(message = "신선도는 0~100 사이여야 합니다.")
    @Range(min = 0, max = 100)
    Integer freshness,
    java.util.List<Long> mediaIds

) implements AuctionPriceRequest{
    public AuctionUpdateRequestDto{
        if (startAt != null) {
            startAt = startAt.withSecond(0).withNano(0);
        }
    }
}
