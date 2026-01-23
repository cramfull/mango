package com.mango.core.auction.dto.response;

import com.mango.core.auction.entity.ReminderStatus;
import com.mango.core.auction.entity.ReminderType;
import java.time.LocalDateTime;

public record AuctionReminderResponseDto (
    Long auctionReminderId,

    ReminderType reminderType,
    LocalDateTime notifyAt,
    ReminderStatus reminderStatus,
    AuctionSimpleResponseDto auction
) {

}
