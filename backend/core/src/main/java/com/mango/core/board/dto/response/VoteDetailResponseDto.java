package com.mango.core.board.dto.response;

public record VoteDetailResponseDto(
    Long voteId,
    Long totalCount,
    Long agreeCount,
    Long disagreeCount,
    Boolean myChoice

) {

}
