package com.mango.core.auction.service;

import com.mango.core.auction.dto.request.AuctionCreateRequestDto;
import com.mango.core.auction.dto.request.AuctionRequestDto;
import com.mango.core.auction.dto.request.AuctionUpdateRequestDto;
import com.mango.core.auction.dto.response.AuctionDetailResponseDto;
import com.mango.core.auction.dto.response.AuctionReminderResponseDto;
import com.mango.core.auction.dto.response.RecentAuctionResponseDto;
import com.mango.core.auction.dto.response.AuctionLikeResponseDto;
import com.mango.core.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.core.common.dto.CursorPageResponseDto;
import com.mango.core.common.dto.CursorRequestDto;

public interface AuctionService {
    AuctionDetailResponseDto createAuction(Long userId, AuctionCreateRequestDto auctionCreateRequestDto);

    AuctionDetailResponseDto getAuction(Long userId, Long auctionId);
    AuctionDetailResponseDto updateAuction(Long userId, Long auctionId, AuctionUpdateRequestDto auctionUpdateRequestDto);

    void deleteAuction(Long userId, Long auctionId);

    void addAuctionLikes(Long userId, Long auctionId);

    void deleteAuctionLikes(Long userId, Long auctionId);

    CursorPageResponseDto<AuctionSimpleResponseDto> getAuctionsWithCursor(Long userId, AuctionRequestDto auctionRequestDto);

    CursorPageResponseDto<AuctionLikeResponseDto> getAuctionLikesWithCursor(Long userId,
        CursorRequestDto cursorRequestDto);

    CursorPageResponseDto<RecentAuctionResponseDto> getAuctionRecentWithCursor(Long userId,
        CursorRequestDto cursorRequestDto);

    CursorPageResponseDto<AuctionReminderResponseDto> getAuctionReminderWithCursor(Long userId,
        CursorRequestDto cursorRequestDto);

    void updateAuctionStatus();

    void addAuctionReminder(Long userId, Long auctionId);

    void cancelAuctionReminder(Long userId, Long auctionId);
}
