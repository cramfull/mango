package com.mango.auction.auction.dto.query;

import com.mango.auction.auction.entity.AuctionStatus;

public record AuctionReminderTarget (
    Long auctionReminderId,
    Long receiverId,
    Long auctionId,
    String auctionTitle,
    AuctionStatus auctionStatus
){

}
