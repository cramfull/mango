package com.mango.core.auction.repository;

import com.mango.core.auction.entity.AuctionReminder;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuctionReminderRepository extends JpaRepository<AuctionReminder, Long> {

    boolean existsByUserIdAndAuctionId(Long userId, Long auctionId);

    Optional<AuctionReminder> findByUserIdAndAuctionId(Long userId, Long auctionId);
}
