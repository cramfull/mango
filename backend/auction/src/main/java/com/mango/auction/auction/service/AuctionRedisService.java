package com.mango.auction.auction.service;

import java.time.Duration;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuctionRedisService {

    private final StringRedisTemplate redisTemplate;

    private final String AUCTION_VIEW_COUNT_PREFIX = "auction:view_count:";
    private final String AUCTION_WINNER_PREFIX = "auction_winner:";

    private final String RECENT_AUCTION_VIEW_PREFIX = "recent_auction:user:";

    private final String SYNC_USER_SET = "recent_auction:sync:users";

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
        return redisTemplate.opsForValue().setIfAbsent(AUCTION_WINNER_PREFIX + auctionId.toString(), userId.toString(),
            Duration.ofHours(24));
    }

    public void deleteAuctionWinner(Long auctionId) {
        redisTemplate.delete(AUCTION_WINNER_PREFIX + auctionId.toString());
    }

    public void addRecentAuctionView(Long userId, Long auctionId) {
        String key = RECENT_AUCTION_VIEW_PREFIX + userId;
        long now = System.currentTimeMillis();

        redisTemplate.opsForZSet().add(key, String.valueOf(auctionId), now);
        redisTemplate.opsForZSet().removeRange(key, 0, -21);
        redisTemplate.opsForSet().add(SYNC_USER_SET, String.valueOf(userId));
    }

    public List<Long> getUsersRecentAuctionIds(Long userId) {
        String key = RECENT_AUCTION_VIEW_PREFIX + userId;

        Set<String> ids = redisTemplate.opsForZSet().reverseRange(key, 0, 19);

        if (ids.isEmpty()) {
            return List.of();
        }

        return ids.stream()
            .map(Long::valueOf)
            .collect(Collectors.toList());
    }
}
