package com.mango.core.search.dto.request;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonInclude.Include;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record SearchRequestDto(
    @NotBlank(message = "검색어는 필수입니다.")
    String keyword,

    @NotNull(message = "탭 정보는 필수입니다.")
    String tab, // auction-on, auction-off, board-buy, board-bye

    Long cursorId,

    Object cursorValue,

    @Positive
    @JsonInclude(Include.NON_NULL)
    Integer size
) {

    public SearchRequestDto {
        if (size == null) {
            size = 20;
        }
    }

    @Override
    public Integer size() {
        return size;
    }
}
