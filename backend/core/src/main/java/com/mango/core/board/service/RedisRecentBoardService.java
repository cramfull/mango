package com.mango.core.board.service;

import java.time.Duration;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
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

    public List<Long> getRecentBoardIds(Long userId) {
        String key = RECENT_BOARD_KEY_PREFIX + userId;
        String deletedKey = "recent_board:deleted";

        Set<String> ids = redisTemplate.opsForZSet().reverseRange(key, 0, 19);
        if (ids == null || ids.isEmpty()) return List.of();

        // 삭제된 ID 목록 가져오기
        Set<String> deletedIds = redisTemplate.opsForSet().members(deletedKey);

        return ids.stream()
            .filter(id -> deletedIds == null || !deletedIds.contains(id)) // 삭제 목록에 없는 것만 통과
            .map(Long::valueOf)
            .collect(Collectors.toList());
    }

    public void addToDeletedSet(Long boardId) {
        String deletedKey = "recent_board:deleted";
        redisTemplate.opsForSet().add(deletedKey, String.valueOf(boardId));
        redisTemplate.expire(deletedKey, Duration.ofDays(1));
    }
}
