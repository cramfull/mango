package com.mango.core.auction.repository.query;

import com.mango.core.auction.dto.request.AuctionRequestDto;
import com.mango.core.auction.dto.response.AuctionReminderResponseDto;
import com.mango.core.auction.dto.response.RecentAuctionResponseDto;
import com.mango.core.auction.dto.response.AuctionLikeResponseDto;
import com.mango.core.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.core.common.dto.CursorRequestDto;
import java.util.List;

public interface AuctionQueryRepository {
    List<AuctionSimpleResponseDto> findAllWithCursor(Long userId, AuctionRequestDto auctionRequestDto);

    List<AuctionLikeResponseDto> findAllLikesWithCursor(Long userId,
        CursorRequestDto cursorRequestDto);

    List<RecentAuctionResponseDto> findAllRecentWithCursor(Long userId,
        CursorRequestDto cursorRequestDto);

    List<AuctionReminderResponseDto> findAllReminderWithCursor(Long userId,
        CursorRequestDto cursorRequestDto);

    void updateAuctionStatus();
}
