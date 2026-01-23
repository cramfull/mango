package com.mango.core.board.scheduler;

import com.mango.core.board.entity.RecentBoard;
import com.mango.core.board.repository.BoardRepository;
import com.mango.core.board.repository.RecentBoardRepository;
import com.mango.core.user.repository.UserRepository;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.jdbc.core.BatchPreparedStatementSetter;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

@Component
@RequiredArgsConstructor
@Slf4j
public class RecentBoardScheduler {

    private final StringRedisTemplate redisTemplate;
    private final JdbcTemplate jdbcTemplate;
    private final TransactionTemplate transactionTemplate;

    private static final String RECENT_BOARD_KEY_PREFIX = "recent_board:user:";
    private static final String SYNC_USER_SET = "recent_board:sync:users";

    private static final String UPSERT_SQL = """
        INSERT INTO recent_boards (user_id, board_id, created_at, modified_at)
        VALUES (?, ?, NOW(), NOW())
        ON DUPLICATE KEY UPDATE modified_at = NOW()
        """;

    private static final String DELETE_OLD_RECORDS_SQL = """
        DELETE FROM recent_boards
        WHERE user_id = ?
        AND id NOT IN (
          SELECT id FROM (
            SELECT id FROM recent_boards
            WHERE user_id = ?
            ORDER BY modified_at DESC LIMIT 20
          ) tmp
        )
        """;

    @Scheduled(fixedDelay = 10000)
    public void syncRecentBoardsToDb() {
        Set<String> userIds = redisTemplate.opsForSet().members(SYNC_USER_SET);
        if (userIds.isEmpty()) {
            return;
        }

        log.info("최근 본 게시글 동기화 시작: 대상 유저 {}명", userIds.size());

        for (String userIdStr : userIds) {
            Long userId = Long.parseLong(userIdStr);

            try {
                transactionTemplate.executeWithoutResult(status -> {
                    syncUserTask(userId);
                });

                redisTemplate.opsForSet().remove(SYNC_USER_SET, userIdStr);
                log.info("최근 본 게시글 유저 {} 동기화 성공", userId);

            } catch (Exception e) {
                log.error("유저 {} 동기화 실패: {}", userId, e.getMessage());
            }
        }
    }

    private void syncUserTask(Long userId) {
        String redisKey = RECENT_BOARD_KEY_PREFIX + userId;
        Set<String> boardIds = redisTemplate.opsForZSet().reverseRange(redisKey, 0, 19);

        if (boardIds.isEmpty()) {
            return;
        }

        List<Long> idList = boardIds.stream().map(Long::valueOf).toList();

        jdbcTemplate.batchUpdate(UPSERT_SQL, new BatchPreparedStatementSetter() {
            @Override
            public void setValues(PreparedStatement ps, int i) throws SQLException {
                ps.setLong(1, userId);
                ps.setLong(2, idList.get(i));
            }

            @Override
            public int getBatchSize() {
                return idList.size();
            }
        });
        jdbcTemplate.update(DELETE_OLD_RECORDS_SQL, userId, userId);
    }
}