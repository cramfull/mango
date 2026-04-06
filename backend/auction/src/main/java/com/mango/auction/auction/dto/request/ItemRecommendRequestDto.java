package com.mango.auction.auction.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.mango.auction.auction.entity.Auction;

public record ItemRecommendRequestDto(
    Long id,
    ItemType type,
    @JsonProperty("sub_type")
    SubType subType,

    String title,
    String content,

    @JsonProperty("category_name")
    String categoryName,

    @JsonProperty("author_id")
    Long authorId
) {
    public enum ItemType {
        AUCTION, BOARD
    }

    public enum SubType {
        BUY, BYE, NONE
    }
    public static ItemRecommendRequestDto fromAuction(Auction auction) {
        return new ItemRecommendRequestDto(
            auction.getId(),
            ItemType.AUCTION,
            SubType.NONE,
            auction.getTitle(),
            auction.getDescription(),
            auction.getCategory().getName(),
            auction.getUser().getId()
        );
    }
}

