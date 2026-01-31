package com.mango.auction.notification.service;

import com.mango.auction.auction.entity.Auction;
import com.mango.auction.auction.entity.AuctionStatus;
import com.mango.auction.notification.message.NotificationCode;

public interface NotificationService {

    void sendAuctionReminder(Long receiverId, Long auctionId, String auctionTitle, AuctionStatus auctionStatus);

    void sendBidResult(Long receiverId, Long bidId, Auction auction, NotificationCode code);

    void sendDeliveryResult(Long receiverId, Long bidId, Auction auction, NotificationCode type);
}