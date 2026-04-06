package com.mango.core.notification.support;

import com.mango.core.notification.dto.response.NotificationPayload;
import com.mango.core.notification.entity.NotificationCode;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class NotificationCommand {
    private Long receiverId;
    private NotificationCode notificationCode;
    private NotificationPayload payload;
    private String message;
}
