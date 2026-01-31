package com.mango.auction.auction.repository.query;

import com.mango.auction.auction.dto.query.AuctionReminderTarget;
import java.time.LocalDateTime;
import java.util.List;

public interface AuctionReminderQueryRepository {

    List<AuctionReminderTarget> findAuctionReminderTargets(LocalDateTime now);
}
