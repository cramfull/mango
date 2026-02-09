package com.mango.core.board.dto.response;

public record VoteResponseDto(
    Long totalCount,
    Long agreeCount,
    Long disagreeCount
) {

}
