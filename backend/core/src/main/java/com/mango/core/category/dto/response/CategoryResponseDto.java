package com.mango.core.category.dto.response;

import com.mango.core.category.entity.Category;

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
