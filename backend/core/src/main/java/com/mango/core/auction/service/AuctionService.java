package com.mango.core.auction.service;

import com.mango.core.auction.dto.request.AuctionCreateRequestDto;
import com.mango.core.auction.dto.request.AuctionUpdateRequestDto;
import com.mango.core.auction.dto.response.AuctionResponseDto;

public interface AuctionService {
    AuctionResponseDto createAuction(Long userId, AuctionCreateRequestDto auctionCreateRequestDto);

    AuctionResponseDto getAuction(Long auctionId);
    AuctionResponseDto updateAuction(Long userId, Long auctionId, AuctionUpdateRequestDto auctionUpdateRequestDto);

    void deleteAuction(Long userId, Long auctionId);
}
