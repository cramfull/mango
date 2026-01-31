package com.mango.auction.notification.message;

import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class NotificationPayloadBuilder {

    // AUCTION_OPEN, AUCTION_START
    public static Map<String, Object> auctionStatus(Long auctionId, String title, String status) {
        return Map.of(
            "auctionId", auctionId,
            "auctionTitle", title,
            "auctionStatus", status
        );
    }

    // AUCTION_SOLD, AUCTION_EXPIRED
    public static Map<String, Object> auctionResult(Long bidId, Long auctionId, String title, String status) {
        return Map.of(
            "bidId", bidId,
            "auctionId", auctionId,
            "auctionTitle", title,
            "auctionStatus", status
        );
    }

    // DELIVERY_OK
    public static Map<String, Object> delivery(Long bidId, String title) {
        return Map.of(
            "bidId", bidId,
            "auctionTitle", title
        );
    }
}
