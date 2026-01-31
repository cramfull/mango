package com.mango.auction.notification.service.impl;

import com.mango.auction.auction.entity.AuctionStatus;
import com.mango.auction.notification.message.NotificationCode;
import com.mango.auction.notification.message.NotificationMessage;
import com.mango.auction.notification.message.NotificationPayloadBuilder;
import com.mango.auction.notification.message.RabbitMessageSender;
import com.mango.auction.notification.service.NotificationService;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final RabbitMessageSender rabbitMessageSender;
    private final NotificationPayloadBuilder notificationPayloadBuilder;

    @Override
    public void sendAuctionReminder(Long receiverId, Long auctionId, String auctionTitle,
        AuctionStatus auctionStatus) {
        Map<String, Object> payload = notificationPayloadBuilder.auctionReminder(
            auctionId,
            auctionTitle,
            auctionStatus.name()
        );

        NotificationCode type;
        if (auctionStatus.equals(AuctionStatus.OPENED)) {
            type = NotificationCode.AUCTION_OPEN;
        } else if (auctionStatus.equals(AuctionStatus.PROGRESS)) {
            type = NotificationCode.AUCTION_START;
        } else {
            log.error(
                "[SendAuctionReminder] AuctionStatus is Wrong receiverId = {}, auctionId = {},auctionStatus = {}",
                receiverId, auctionId, auctionStatus);
            return;
        }

        NotificationMessage message = NotificationMessage.create(receiverId, type, payload);
        rabbitMessageSender.send(message);
    }

    @Override
    public void sendBidResult(Long receiverId, Long bidId, Long auctionId, String auctionTitle, AuctionStatus auctionStatus) {
        Map<String, Object> payload = notificationPayloadBuilder.auctionBidResult(
            bidId,
            auctionId,
            auctionTitle,
            auctionStatus.name()
        );

        NotificationCode type;
        if (auctionStatus.equals(AuctionStatus.SOLD)) {
            type = NotificationCode.AUCTION_SOLD;
        } else if (auctionStatus.equals(AuctionStatus.EXPIRED)) {
            type = NotificationCode.AUCTION_EXPIRED;
        } else {
            log.error(
                "[SendBidResult] Auction Status is Wrong receiverId = {}, auctionId = {},auctionStatus = {}",
                receiverId, auctionId, auctionStatus);
            return;
        }

        NotificationMessage message = NotificationMessage.create(receiverId, type, payload);
        rabbitMessageSender.send(message);
    }

    @Override
    public void sendDeliveryResult(Long receiverId, Long bidId, String auctionTitle) {
        Map<String, Object> payload = notificationPayloadBuilder.delivery(
            bidId,
            auctionTitle
        );

        NotificationMessage message = NotificationMessage.create(receiverId, NotificationCode.DELIVERY_OK, payload);
        rabbitMessageSender.send(message);
    }
}
