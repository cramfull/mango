package com.mango.auction.auction.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuctionRedisService {

    private final StringRedisTemplate redisTemplate;

    private final String AUCTION_VIEW_COUNT_PREFIX = "auction:view_count:";
    private final String AUCTION_WINNER_PREFIX = "auction_winner:";

    public void incrementViewCount(Long auctionId) {
        String key = AUCTION_VIEW_COUNT_PREFIX + auctionId;
        redisTemplate.opsForValue().increment(key);
    }

    public Long getViewCountIncrement(Long auctionId) {
        String key = AUCTION_VIEW_COUNT_PREFIX + auctionId;
        String value = redisTemplate.opsForValue().get(key);
        return (value == null || value.isBlank()) ? 0L : Long.parseLong(value);
    }

    public boolean isAuctionHasWinner(Long auctionId) {
        return redisTemplate.hasKey(AUCTION_WINNER_PREFIX + auctionId);
    }

    public boolean addAuctionWinner(Long userId, Long auctionId) {
        return redisTemplate.opsForValue().setIfAbsent(AUCTION_WINNER_PREFIX + auctionId.toString(), userId.toString());
    }

    public void deleteAuctionWinner(Long auctionId) {
        redisTemplate.delete(AUCTION_WINNER_PREFIX + auctionId.toString());
    }
}
