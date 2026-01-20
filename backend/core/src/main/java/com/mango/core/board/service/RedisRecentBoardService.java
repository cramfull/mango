package com.mango.core.board.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RedisRecentBoardService {

    private final StringRedisTemplate redisTemplate;
    private static final String RECENT_BOARD_KEY_PREFIX = "recent_board:user:";
    private static final String SYNC_USER_SET = "recent_board:sync:users";

    public void addRecentBoardView(Long userId, Long boardId) {
        String key = RECENT_BOARD_KEY_PREFIX + userId;
        long now = System.currentTimeMillis();

        redisTemplate.opsForZSet().add(key, String.valueOf(boardId), now);
        redisTemplate.opsForZSet().removeRange(key, 0, -21);
        redisTemplate.opsForSet().add(SYNC_USER_SET, String.valueOf(userId));
    }
}
