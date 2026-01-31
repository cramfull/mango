package com.mango.core.board.scheduler;

import com.mango.core.board.repository.BoardRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class BoardScheduler {

    private final BoardRepository boardRepository;
    @Scheduled(cron = "0 0 * * * *")
    public void schedulePopularityUpdate() {
        log.info("🕒 [인기순 점수 갱신] 최근 30일 게시글 대상 점수 계산 시작");
        try {
            boardRepository.updatePopularityScoresFast();
            log.info("[인기순 점수 갱신] 완료");
        } catch (Exception e) {
            log.error("[인기순 점수 갱신] 실패 : {}", e.getMessage());
        }
    }
}
