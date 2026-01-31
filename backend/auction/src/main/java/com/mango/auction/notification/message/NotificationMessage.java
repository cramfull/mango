package com.mango.auction.notification.message;

import java.util.Map;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class NotificationMessage {

    private Long receiverId;
    private NotificationCode type;
    private Map<String, Object> payload;

    public static NotificationMessage create(Long receiverId, NotificationCode type,
        Map<String, Object> payload) {
        return NotificationMessage.builder()
            .receiverId(receiverId)
            .type(type)
            .payload(payload)
            .build();
    }
}
