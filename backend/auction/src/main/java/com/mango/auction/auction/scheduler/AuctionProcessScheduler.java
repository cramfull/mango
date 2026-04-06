package com.mango.auction.auction.scheduler;

import com.mango.auction.auction.dto.query.AuctionReminderTarget;
import com.mango.auction.auction.entity.AuctionStatus;
import com.mango.auction.auction.repository.AuctionReminderRepository;
import com.mango.auction.auction.service.AuctionBatchService;
import com.mango.auction.auction.service.AuctionService;
import com.mango.auction.notification.message.NotificationCode;
import com.mango.auction.notification.service.NotificationService;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.javacrumbs.shedlock.spring.annotation.SchedulerLock;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class AuctionProcessScheduler {

    private final AuctionService auctionService;
    private final NotificationService notificationService;
    private final AuctionBatchService auctionBatchService;

    @Scheduled(cron = "0 * * * * *")
    @SchedulerLock(name = "auction_task_lock", lockAtMostFor = "50s", lockAtLeastFor = "10s")
    public void scheduleAuctionTasks() {
        log.info("옥션 스테이터스 동기화 시작");
        LocalDateTime now = LocalDateTime.now().plusSeconds(2);
        // auctions status update
        auctionService.updateAuctionStatus(now);

        log.info("옥션 스테이터스 동기화 끝");

        // 알림 로직
            // 대상 조회
            // 발송 ( rabbitmq 발행 )
            // JDBC Batch Update로 일괄 변경
        publishAuctionReminderNotifications(now);
    }

    private void publishAuctionReminderNotifications(LocalDateTime now) {
        // 대상 조회
        List<AuctionReminderTarget> auctionReminderTargets = auctionService.getAllAuctionReminderTargets(now);

        if (auctionReminderTargets.isEmpty()) {
            return;
        }
        
        // 알림 전송
        auctionReminderTargets.forEach(
            target -> {
                notificationService.sendAuctionReminder(
                    target.receiverId(),
                    target.auctionId(),
                    target.auctionTitle(),
                    target.auctionStatus()
                );
            }
        );

        // 알림 전송 상태 배치 업데이트
        auctionBatchService.syncReminderStatus("auction_reminders",
            auctionReminderTargets.stream()
                .map(target -> new Object[]{target.auctionReminderId()})
                .toList()
        );
    }
}
