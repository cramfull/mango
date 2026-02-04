package com.mango.auction.auction.service;

import com.mango.auction.auction.dto.response.AuctionActivityResponseDto;
import com.mango.auction.auction.dto.response.AuctionShortsResponseDto;
import java.util.List;

public interface AuctionShortsService {

    AuctionActivityResponseDto getAuctionActivity(Long userId);

    List<AuctionShortsResponseDto> getAuctionShortsBulk(List<Long> auctionIdList, Long userId);

    List<Long> getRandomIds(int limit);
}
