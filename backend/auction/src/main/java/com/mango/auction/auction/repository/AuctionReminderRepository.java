package com.mango.auction.auction.repository;

import com.mango.auction.auction.entity.AuctionReminder;
import com.mango.auction.auction.entity.ReminderStatus;
import com.mango.auction.auction.repository.query.AuctionReminderQueryRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface AuctionReminderRepository extends JpaRepository<AuctionReminder, Long>,
    AuctionReminderQueryRepository {

    boolean existsByUserIdAndAuctionId(Long userId, Long auctionId);

    boolean existsByUserIdAndAuctionIdAndReminderStatus(Long userId, Long auctionId, ReminderStatus reminderStatus);

    void deleteAllByUserIdAndAuctionId(Long userId, Long auctionId);
}
