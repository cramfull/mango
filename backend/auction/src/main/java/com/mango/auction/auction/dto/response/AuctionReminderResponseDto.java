package com.mango.auction.auction.dto.response;

import com.mango.auction.auction.entity.ReminderStatus;
import com.mango.auction.auction.entity.ReminderType;
import java.time.LocalDateTime;

public record AuctionReminderResponseDto (
    Long auctionReminderId,

    ReminderType reminderType,
    LocalDateTime notifyAt,
    ReminderStatus reminderStatus,
    AuctionSimpleResponseDto auction
) {

}
