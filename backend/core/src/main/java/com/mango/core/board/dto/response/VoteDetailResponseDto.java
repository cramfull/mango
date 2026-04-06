package com.mango.core.board.dto.response;

public record VoteDetailResponseDto(
    Long voteId,
    Long totalCount,
    Long agreeCount,
    Long disagreeCount,
    Boolean myChoice

) {
    public VoteDetailResponseDto(Long voteId, Long totalCount, Long agreeCount, Boolean isVoted) {
        this(
            voteId,
            totalCount != null ? totalCount : 0L,
            agreeCount != null ? agreeCount : 0L,
            (totalCount != null && agreeCount != null) ? (totalCount - agreeCount) : 0L,
            isVoted
        );
    }
}
