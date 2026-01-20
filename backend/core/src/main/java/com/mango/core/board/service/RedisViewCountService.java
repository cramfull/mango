package com.mango.core.board.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RedisViewCountService {

    private final StringRedisTemplate redisTemplate;
    private static final String VIEW_COUNT_KEY_PREFIX = "board:view_count:";

    public Long incrementAndViewCount(Long boardId, Long dbViewCount) {
        String key = VIEW_COUNT_KEY_PREFIX + boardId;

        Long incrementedCount = redisTemplate.opsForValue().increment(key);

        if (incrementedCount == 1) {
            redisTemplate.opsForValue().set(key, String.valueOf(dbViewCount + 1));
            return dbViewCount + 1;
        }

        return incrementedCount;
    }
}
