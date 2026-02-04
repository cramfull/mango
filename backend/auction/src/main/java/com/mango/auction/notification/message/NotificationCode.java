package com.mango.auction.notification.message;

public enum NotificationCode {
    AUCTION_OPEN, AUCTION_START,
    // auctionId, auctionTitle, auctionStatus

    AUCTION_SOLD, AUCTION_EXPIRED,
    // bidId, auctionId, auctionTitle, auctionStatus

    DELIVERY_NEW, DELIVERY_UPDATE
    // bidId, auctionTitle
}
