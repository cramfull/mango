package com.mango.auction.auction.service.impl;

import com.mango.auction.auction.dto.response.AuctionActivityResponseDto;
import com.mango.auction.auction.dto.response.AuctionShortsResponseDto;
import com.mango.auction.auction.repository.AuctionLikeRepository;
import com.mango.auction.auction.repository.AuctionRepository;
import com.mango.auction.auction.repository.RecentAuctionRepository;
import com.mango.auction.auction.service.AuctionRedisService;
import com.mango.auction.auction.service.AuctionShortsService;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Service
@Transactional(readOnly = true)
public class AuctionShortsServiceImpl implements AuctionShortsService {

    private final AuctionRepository auctionRepository;
    private final AuctionRedisService auctionRedisService;
    private final RecentAuctionRepository recentAuctionRepository;
    private final AuctionLikeRepository auctionLikeRepository;

    @Override
    public AuctionActivityResponseDto getAuctionActivity(Long userId) {

        List<Long> redisRecentIds = auctionRedisService.getUsersRecentAuctionIds(userId);

        List<Long> finalRecentIds = new ArrayList<>(redisRecentIds);
        int limit = 20;
        if (finalRecentIds.size() < limit) {
            List<Long> dbRecentIds = recentAuctionRepository.findRecentAuctionId(
                userId,
                redisRecentIds,
                limit - finalRecentIds.size()
            );
            finalRecentIds.addAll(dbRecentIds);
        }

        List<Long> likeIds = auctionLikeRepository.findAllAuctionIdsByUserId(userId);

        List<Long> authoredIds = auctionRepository.findAllIdsByUserId(userId);

        return new AuctionActivityResponseDto(
            finalRecentIds,
            likeIds,
            authoredIds
        );
    }

    @Override
    public List<AuctionShortsResponseDto> getAuctionShortsBulk(List<Long> auctionIdList,
        Long userId) {
        return auctionRepository.findAllShorts(userId, auctionIdList);
    }

    @Override
    public List<Long> getRandomIds(int limit) {
        return auctionRepository.findRandomIds(limit);
    }
}
