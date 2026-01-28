package com.mango.core.shorts.dto.request;

import java.util.List;

public record PersonalItemRequestDto(
    List<Long> recentBoardIds,
    List<Long> auctionRecentIds,
    List<Long> auctionLikeIds,
    int limit
) {

    public static PersonalItemRequestDto of(List<Long> recentBoardIds, List<Long> auctionRecentIds,
        List<Long> auctionLikeIds, int limit) {
        return new PersonalItemRequestDto(recentBoardIds, auctionRecentIds, auctionLikeIds, limit);
    }

}
