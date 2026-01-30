package com.mango.core.notification.service.impl;

import com.mango.core.notification.dto.response.NotificationPayload;
import com.mango.core.notification.dto.response.NotificationResponseDto;
import com.mango.core.notification.entity.NotificationType;
import com.mango.core.notification.repository.NotificationRepository;
import com.mango.core.notification.repository.SseEmitterRepository;
import com.mango.core.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;


@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final SseEmitterRepository sseEmitterRepository;


    @Override
    public SseEmitter subscribe(Long userId) {
        return null;
    }

    @Override
    public void createAndSendNotification(Long userId, NotificationType notificationType,
        NotificationPayload payload, String message) {

    }

    @Override
    public void sendToClient(String emitterId, SseEmitter emitter, String eventName,
        NotificationResponseDto data) {

    }
}
