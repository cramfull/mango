package com.mango.core.board.scheduler;

import com.mango.core.board.repository.BoardRepository;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.Cursor;
import org.springframework.data.redis.core.RedisCallback;
import org.springframework.data.redis.core.ScanOptions;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Slf4j
@RequiredArgsConstructor
public class ViewCountScheduler {

    private final StringRedisTemplate redisTemplate;
    private final JdbcTemplate jdbcTemplate;
    private static final String VIEW_COUNT_KEY_PREFIX = "board:view_count:";

    @Transactional
    @Scheduled(fixedDelay = 600000)
    public void syncViewCountToDb() {
        ScanOptions options = ScanOptions.scanOptions()
            .match(VIEW_COUNT_KEY_PREFIX + "*")
            .count(100)
            .build();

        List<Object[]> batchArgs = new ArrayList<>();
        List<String> keysToDelete = new ArrayList<>();

        try (Cursor<String> cursor = redisTemplate.scan(options)) {
            while (cursor.hasNext()) {
                String key = cursor.next();
                String value = redisTemplate.opsForValue().get(key);

                if (value != null) {
                    long boardId = Long.parseLong(key.substring(VIEW_COUNT_KEY_PREFIX.length()));
                    long viewCountDelta = Long.parseLong(value);

                    batchArgs.add(new Object[]{viewCountDelta, boardId});
                    keysToDelete.add(key);
                }
            }
        } catch (Exception e) {
            log.error("조회수 동기화 중 에러 발생: ", e);
        }

        if (batchArgs.isEmpty()) return;

        jdbcTemplate.batchUpdate("UPDATE boards SET view_count = view_count + ? WHERE id = ?", batchArgs);

        redisTemplate.delete(keysToDelete);

        log.info("[조회수 동기화 완료] {}건 반영", batchArgs.size());
    }
}
