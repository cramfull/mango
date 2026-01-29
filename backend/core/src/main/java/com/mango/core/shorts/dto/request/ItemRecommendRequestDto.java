package com.mango.core.shorts.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;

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

    // SubType.java
    public enum SubType {
        BUY, BYE, NONE
    }
}
