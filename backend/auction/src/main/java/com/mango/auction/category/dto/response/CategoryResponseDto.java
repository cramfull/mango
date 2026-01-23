package com.mango.auction.category.dto.response;

import com.mango.auction.category.entity.Category;

public record CategoryResponseDto (
    Long id,
    String name
) {

    public static CategoryResponseDto from(Category category) {
        return new CategoryResponseDto(
            category.getId(),
            category.getName()
        );
    }
}
