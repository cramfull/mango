package com.mango.auction.auction.service.impl;

import com.mango.auction.auction.dto.response.AuctionActivityResponseDto;
import com.mango.auction.auction.dto.response.AuctionShortsResponseDto;
import com.mango.auction.auction.repository.AuctionRepository;
import com.mango.auction.auction.service.AuctionShortsService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Service
@Transactional(readOnly = true)
public class AuctionShortsServiceImpl implements AuctionShortsService {

    private final AuctionRepository auctionRepository;

    @Override
    public AuctionActivityResponseDto getAuctionActivity(Long userId) {
        return null;
    }

    @Override
    public List<AuctionShortsResponseDto> getAuctionShortsBulk(List<Long> auctionIdList,
        Long userId) {
        return auctionRepository.findAllShorts(userId, auctionIdList);
    }
}
