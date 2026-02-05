package com.mango.auction.notification.message;

import java.util.HashMap;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class NotificationPayloadBuilder {

    // AUCTION_OPEN, AUCTION_START
    public Map<String, Object> auctionReminder(Long auctionId, String title, String status) {
        return Map.of(
            "auctionId", auctionId,
            "auctionTitle", title,
            "auctionStatus", status
        );
    }

    // AUCTION_SOLD, AUCTION_EXPIRED
    public Map<String, Object> auctionBidResult(Long bidId, Long auctionId, String title, String status) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("bidId", bidId); // null 허용
        payload.put("auctionId", auctionId);
        payload.put("auctionTitle", title);
        payload.put("auctionStatus", status);
        return payload;
    }

    // DELIVERY_NEW, DELIVERY_UPDATE
    public Map<String, Object> delivery(Long bidId, String title) {
        return Map.of(
            "bidId", bidId,
            "auctionTitle", title
        );
    }
}
