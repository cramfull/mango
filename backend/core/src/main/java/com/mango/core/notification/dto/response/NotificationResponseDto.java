package com.mango.core.notification.dto.response;

import com.mango.core.notification.entity.Notification;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


public record NotificationResponseDto(
    Long id,
    String type,
    NotificationPayload payload,
    String message,
    Boolean isRead,
    String createdAt
) {

    public static NotificationResponseDto create(Long id, String type, NotificationPayload payload,
        String message, Boolean isRead, String createdAt) {
        return new NotificationResponseDto(id, type, payload, message, isRead, createdAt);
    }

    public static NotificationResponseDto from(Notification notification) {
        return create(notification.getId(), notification.getNotificationType().getName(),
            notification.getNotificationPayload(), notification.getMessage(),
            notification.getIsRead(), notification.getCreatedAt().toString());
    }
}