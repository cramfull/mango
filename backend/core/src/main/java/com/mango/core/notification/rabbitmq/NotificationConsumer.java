package com.mango.core.notification.rabbitmq;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mango.core.notification.dto.request.NotificationMessage;
import com.mango.core.notification.dto.response.NotificationPayload;
import com.mango.core.notification.dto.response.NotificationResponseDto;
import com.mango.core.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class NotificationConsumer {

    private final NotificationService notificationService;

    @RabbitListener(queues = "${rabbitmq.notification.queue-name}")
    public void receiveNotification(NotificationMessage request) {
        log.info("알림 메시지 수신: 타입={}, 수신자={}", request.type(), request.receiverId());
        try {
            NotificationResponseDto notificationResponseDto = notificationService.createNotification(
                request.receiverId(),
                request.type(),
                request.payload(),
                request.type().getMessage()
            );

            notificationService.sendNotification(request.receiverId(), notificationResponseDto);
        } catch (Exception e) {
            log.error("알림 처리 실패: {}", e.getMessage());
        }
    }
}