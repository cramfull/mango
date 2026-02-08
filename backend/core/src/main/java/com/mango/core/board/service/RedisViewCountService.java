package com.mango.core.board.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RedisViewCountService {

    private final StringRedisTemplate redisTemplate;
    private static final String VIEW_COUNT_KEY_PREFIX = "board:view_count:";

    public void incrementViewCount(Long boardId) {
        String key = VIEW_COUNT_KEY_PREFIX + boardId;
        redisTemplate.opsForValue().increment(key);
    }

    public Long getViewCountIncrement(Long boardId) {
        String key = VIEW_COUNT_KEY_PREFIX + boardId;
        String value = redisTemplate.opsForValue().get(key);
        return (value == null || value.isBlank()) ? 0L : Long.parseLong(value);
    }

    public Map<Long, Long> getViewCounts(List<Long> boardIds) {
        if (boardIds == null || boardIds.isEmpty()) {
            return Map.of();
        }
        List<String> keys = boardIds.stream()
            .map(id -> VIEW_COUNT_KEY_PREFIX + id)
            .toList();
        List<String> values = redisTemplate.opsForValue().multiGet(keys);
        Map<Long, Long> viewCountMap = new HashMap<>();
        if (values != null) {
            for (int i = 0; i < boardIds.size(); i++) {
                String value = values.get(i);
                if (value != null) {
                    viewCountMap.put(boardIds.get(i), Long.parseLong(value));
                }
            }
        }
        return viewCountMap;
    }
}
