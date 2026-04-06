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
    private static final String AUCTION_PROCESSING_PREFIX = "auction:processing:";
    private static final String AUCTION_SOLD_PREFIX = "auction:sold:";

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

    public boolean isAuctionSold(Long auctionId) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(AUCTION_SOLD_PREFIX + auctionId));
    }

    public boolean isAuctionProcessing(Long auctionId) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(AUCTION_PROCESSING_PREFIX + auctionId));
    }

    public void markSold(Long auctionId, Long bidId, Duration ttl) {
        redisTemplate.opsForValue().set(
            AUCTION_SOLD_PREFIX + auctionId,
            bidId.toString(),
            ttl
        );
    }

    public Long getSoldBidId(Long auctionId) {
        String v = redisTemplate.opsForValue().get(AUCTION_SOLD_PREFIX + auctionId);
        return (v == null || v.isBlank()) ? null : Long.parseLong(v);
    }

    public boolean tryStartProcessing(Long userId, Long auctionId) {
        return Boolean.TRUE.equals(
            redisTemplate.opsForValue().setIfAbsent(
                AUCTION_PROCESSING_PREFIX + auctionId,
                userId.toString(),
                Duration.ofSeconds(3L)
            )
        );
    }

    public void endProcessing(Long auctionId) {
        redisTemplate.delete(AUCTION_PROCESSING_PREFIX + auctionId);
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
