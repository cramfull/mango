package com.mango.core.notification.service;

import com.mango.core.notification.dto.response.NotificationPayload;
import com.mango.core.notification.dto.response.NotificationResponseDto;
import com.mango.core.notification.entity.NotificationType;
import java.util.List;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

public interface NotificationService {
     SseEmitter subscribe(Long userId);
     void createAndSendNotification(Long userId, NotificationType notificationType,
        NotificationPayload payload, String message);

    void sendToClient(String emitterId, SseEmitter emitter, String eventName,
        NotificationResponseDto data);

//    List<NotificationResponseDto>
}
