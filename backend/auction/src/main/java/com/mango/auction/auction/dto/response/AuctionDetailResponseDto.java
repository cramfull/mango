package com.mango.auction.auction.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonUnwrapped;
import com.mango.auction.media.dto.response.BoardMediaResponseDto;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record AuctionDetailResponseDto(
    @JsonUnwrapped
    AuctionSimpleResponseDto auctionSimpleResponseDto,
    String description,
    Integer freshness,
    SellerResponseDto seller,
    List<BoardMediaResponseDto> media
) {

    public static AuctionDetailResponseDto from(
        AuctionSimpleResponseDto auctionSimpleResponseDto,
        String description,
        Integer freshness,
        SellerResponseDto seller,
        List<BoardMediaResponseDto> media
    ) {
        return new AuctionDetailResponseDto(
            auctionSimpleResponseDto,
            description,
            freshness,
            seller,
            media
        );
    }
}