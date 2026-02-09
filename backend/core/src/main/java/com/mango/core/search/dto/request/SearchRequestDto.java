package com.mango.core.search.dto.request;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonInclude.Include;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record SearchRequestDto(
    @NotBlank(message = "검색어는 필수입니다.")
    @Size(max = 30, message = "검색어는 1자 이상 30자 이하로 입력해주세요.")
    String keyword,

    @NotNull(message = "탭 정보는 필수입니다.")
    @Pattern(regexp = "^(auction-on|auction-off|board-buy|board-bye)$", message = "유효하지 않은 탭 정보입니다.")
    String tab, // auction-on, auction-off, board-buy, board-bye

    Long cursorId,

    Object cursorValue,

    @Positive
    @Max(value = 100, message = "한 번에 최대 100개까지만 조회할 수 있습니다.")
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
