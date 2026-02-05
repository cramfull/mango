package com.mango.auction.auction.repository.query;

import com.mango.auction.auction.dto.query.AuctionStatusUpdateDto;
import com.mango.auction.auction.dto.request.AuctionLikeRequestDto;
import com.mango.auction.auction.dto.request.AuctionReminderRequestDto;
import com.mango.auction.auction.dto.request.AuctionRequestDto;
import com.mango.auction.auction.dto.response.AuctionDetailResponseDto;
import com.mango.auction.auction.dto.response.AuctionLikeResponseDto;
import com.mango.auction.auction.dto.response.AuctionReminderResponseDto;
import com.mango.auction.auction.dto.response.AuctionShortsResponseDto;
import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.auction.dto.response.RecentAuctionResponseDto;
import com.mango.auction.auction.entity.Auction;
import com.mango.auction.common.dto.CursorRequestDto;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface AuctionQueryRepository {
    Optional<AuctionDetailResponseDto> findAuctionDetail(Long userId, Long auctionId);

    Optional<Auction> findDetailById(Long auctionId);

    List<AuctionSimpleResponseDto> findAllWithCursor(Long userId,
        AuctionRequestDto auctionRequestDto);

    List<AuctionLikeResponseDto> findAllLikesWithCursor(Long userId,
        AuctionLikeRequestDto auctionLikeRequestDto);

    @Deprecated
    List<RecentAuctionResponseDto> findAllRecentWithCursor(Long userId,
        CursorRequestDto cursorRequestDto);

    List<AuctionReminderResponseDto> findAllReminderWithCursor(Long userId,
        AuctionReminderRequestDto auctionReminderRequestDto);

    List<AuctionStatusUpdateDto> updateAndGetAuctionStatus(LocalDateTime now);

    List<AuctionSimpleResponseDto> findAllUsersAuctions(Long userId, Long loginUserId,
        CursorRequestDto cursorRequestDto
    );

    List<AuctionSimpleResponseDto> findAuctionsWithAuctionIds(Long userId, List<Long> auctionIds);

    List<AuctionShortsResponseDto> findAllShorts(Long userId, List<Long> auctionIdList);

    List<Long> findRecentlyFinishedAuctionIds();
}
