package com.mango.core.auction.scheduler;

import com.mango.core.auction.service.AuctionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
//import net.javacrumbs.shedlock.spring.annotation.SchedulerLock;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class AuctionStatusScheduler {

    private final AuctionService auctionService;

//    @Scheduled(cron = "0 * * * * *")
//    @SchedulerLock(name = "auction_task_lock", lockAtMostFor = "50s", lockAtLeastFor = "10s")
//    public void scheduleAuctionTasks() {
//        // auctions status update
//        auctionService.updateAuctionStatus();
//
//        // 알림 로직
//        // 대상 조회
//        // 발송 ( kafka 발행 )
//        // JDBC Batch Update로 일괄 변경
//    }
}
