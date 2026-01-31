package com.mango.core.notification.service;

import com.mango.core.common.dto.ListResponseDto;
import com.mango.core.notification.dto.request.NotificationRequestDto;
import com.mango.core.notification.dto.response.NotificationCountResponseDto;
import com.mango.core.notification.dto.response.NotificationPayload;
import com.mango.core.notification.dto.response.NotificationResponseDto;
import com.mango.core.notification.entity.NotificationCode;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

public interface NotificationService {
     SseEmitter subscribe(Long userId);

     void createAndSendNotification(Long userId, NotificationCode type,
        NotificationPayload payload, String message);

    void sendToClient(String emitterId, SseEmitter emitter, String eventName,
        NotificationResponseDto data);

    ListResponseDto<NotificationResponseDto> getAllUsersNotifications(Long userId);

    NotificationCountResponseDto getUnreadNotificationCount(Long userId);

    void deleteNotifications(Long userId, NotificationRequestDto notificationRequestDto);

    void readNotifications(Long userId, NotificationRequestDto notificationRequestDto);
}
