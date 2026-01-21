package com.mango.core.auction.service;

import com.mango.core.auction.dto.request.AuctionCreateRequestDto;
import com.mango.core.auction.dto.request.AuctionUpdateRequestDto;
import com.mango.core.auction.dto.response.AuctionResponseDto;
import java.util.List;

public interface AuctionService {
    AuctionResponseDto createAuction(Long userId, AuctionCreateRequestDto auctionCreateRequestDto);

    AuctionResponseDto getAuction(Long userId, Long auctionId);
    AuctionResponseDto updateAuction(Long userId, Long auctionId, AuctionUpdateRequestDto auctionUpdateRequestDto);

    void deleteAuction(Long userId, Long auctionId);

    void addAuctionLikes(Long userId, Long auctionId);

    void deleteAuctionLikes(Long userId, Long auctionId);
}
