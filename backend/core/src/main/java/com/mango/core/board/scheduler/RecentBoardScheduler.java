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
    private static final String DELETED_BOARD_SET = "recent_board:deleted";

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
        // 1. 전체 삭제 목록 미리 확보 (성능 최적화)
        Set<String> deletedIds = redisTemplate.opsForSet().members(DELETED_BOARD_SET);
        Set<String> userIds = redisTemplate.opsForSet().members(SYNC_USER_SET);

        if (userIds == null || userIds.isEmpty()) return;

        for (String userIdStr : userIds) {
            Long userId = Long.parseLong(userIdStr);
            transactionTemplate.executeWithoutResult(status -> {
                syncUserTask(userId, deletedIds);
            });
            redisTemplate.opsForSet().remove(SYNC_USER_SET, userIdStr);
        }
    }

    private void syncUserTask(Long userId, Set<String> deletedIds) {
        String redisKey = RECENT_BOARD_KEY_PREFIX + userId;
        if (deletedIds != null && !deletedIds.isEmpty()) {
            redisTemplate.opsForZSet().remove(redisKey, deletedIds.toArray());
        }

        Set<String> boardIds = redisTemplate.opsForZSet().reverseRange(redisKey, 0, 19);

        if (boardIds == null || boardIds.isEmpty()) return;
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