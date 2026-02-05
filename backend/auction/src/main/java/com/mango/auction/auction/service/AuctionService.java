package com.mango.auction.auction.service;

import com.mango.auction.auction.dto.query.AuctionReminderTarget;
import com.mango.auction.auction.dto.request.AuctionBidRequestDto;
import com.mango.auction.auction.dto.request.AuctionCreateRequestDto;
import com.mango.auction.auction.dto.request.AuctionLikeRequestDto;
import com.mango.auction.auction.dto.request.AuctionReminderRequestDto;
import com.mango.auction.auction.dto.request.AuctionRequestDto;
import com.mango.auction.auction.dto.request.AuctionUpdateRequestDto;
import com.mango.auction.auction.dto.response.AuctionBidResponseDto;
import com.mango.auction.auction.dto.response.AuctionCreateResponseDto;
import com.mango.auction.auction.dto.response.AuctionDetailResponseDto;
import com.mango.auction.auction.dto.response.AuctionLikeResponseDto;
import com.mango.auction.auction.dto.response.AuctionReminderResponseDto;
import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.auction.dto.response.AuctionUpdateResponseDto;
import com.mango.auction.auction.dto.response.RecentAuctionResponseDto;
import com.mango.auction.common.dto.CursorPageResponseDto;
import com.mango.auction.common.dto.CursorRequestDto;
import com.mango.auction.common.dto.ListResponseDto;
import java.time.LocalDateTime;
import java.util.List;

public interface AuctionService {
    AuctionCreateResponseDto createAuction(Long userId, AuctionCreateRequestDto auctionCreateRequestDto);

    AuctionDetailResponseDto getAuction(Long userId, Long auctionId);
    AuctionUpdateResponseDto updateAuction(Long userId, Long auctionId, AuctionUpdateRequestDto auctionUpdateRequestDto);

    void deleteAuction(Long userId, Long auctionId);

    void addAuctionLikes(Long userId, Long auctionId);

    void deleteAuctionLikes(Long userId, Long auctionId);

    CursorPageResponseDto<AuctionSimpleResponseDto> getAuctionsWithCursor(Long userId, AuctionRequestDto auctionRequestDto);

    CursorPageResponseDto<AuctionLikeResponseDto> getAuctionLikesWithCursor(Long userId,
        AuctionLikeRequestDto auctionLikeRequestDto);

    ListResponseDto<AuctionSimpleResponseDto> getRecentAuctions(Long userId);

    CursorPageResponseDto<AuctionReminderResponseDto> getAuctionReminderWithCursor(Long userId,
        AuctionReminderRequestDto auctionReminderRequestDto);

    void updateAuctionStatus(LocalDateTime now);

    void addAuctionReminder(Long userId, Long auctionId);

    void cancelAuctionReminder(Long userId, Long auctionId);

    CursorPageResponseDto<AuctionSimpleResponseDto> getUsersAuctions(Long userId, Long loginUserId, CursorRequestDto cursorRequestDto);

    AuctionBidResponseDto bidsOnAuctions(Long userId, Long auctionId,
        AuctionBidRequestDto auctionBidRequestDto, LocalDateTime arrivalTime);

    List<AuctionReminderTarget> getAllAuctionReminderTargets(LocalDateTime now);
}
