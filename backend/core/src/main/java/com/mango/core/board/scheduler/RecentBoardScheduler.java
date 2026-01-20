package com.mango.core.board.scheduler;

import com.mango.core.board.entity.RecentBoard;
import com.mango.core.board.repository.BoardRepository;
import com.mango.core.board.repository.RecentBoardRepository;
import com.mango.core.user.repository.UserRepository;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
@Slf4j
public class RecentBoardScheduler {

    private final StringRedisTemplate redisTemplate;
    private final RecentBoardRepository recentBoardRepository;
    private final BoardRepository boardRepository;
    private final UserRepository userRepository;

    private static final String RECENT_BOARD_KEY_PREFIX = "recent_board:user:";
    private static final String SYNC_USER_SET = "recent_board:sync:users";

    @Transactional
    @Scheduled(fixedDelay = 600000) // 10분마다 실행
    public void syncRecentBoardsToDb() {

        Set<String> userIds = redisTemplate.opsForSet().members(SYNC_USER_SET);
        if (userIds.isEmpty()) return;

        for (String userIdStr : userIds) {
            Long userId = Long.parseLong(userIdStr);
            String redisKey = RECENT_BOARD_KEY_PREFIX + userId;

            Set<String> boardIds = redisTemplate.opsForZSet().reverseRange(redisKey, 0, 19);
            if (boardIds.isEmpty()) continue;

            for (String boardIdStr : boardIds) {
                Long boardId = Long.parseLong(boardIdStr);

                recentBoardRepository.findByUserIdAndBoardId(userId, boardId)
                    .ifPresentOrElse(
                        recentBoardRepository::save,
                        () -> {
                            recentBoardRepository.save(RecentBoard.builder()
                                .user(userRepository.getReferenceById(userId))
                                .board(boardRepository.getReferenceById(boardId))
                                .build());
                        }
                    );
            }

            cleanupDbLimit(userId);

            redisTemplate.opsForSet().remove(SYNC_USER_SET, userIdStr);
        }
        log.info("최근 본 게시글 {}명의 데이터 DB 동기화 완료", userIds.size());
    }

    private void cleanupDbLimit(Long userId) {
        List<RecentBoard> allRecent = recentBoardRepository.findAllByUserIdOrderByModifiedAtDesc(userId);
        if (allRecent.size() > 20) {
            List<RecentBoard> toDelete = allRecent.subList(20, allRecent.size());
            recentBoardRepository.deleteAllInBatch(toDelete);
        }
    }
}
