package com.mango.auction.notification.message;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class RabbitMessageSender {

    private final RabbitTemplate rabbitTemplate;

    @Value("${rabbitmq.notification.exchange}")
    private String EXCHANGE_NAME;

    @Value("${rabbitmq.notification.routing-key}")
    private String ROUTING_KEY;

    public void send(NotificationMessage notificationMessage) {
        try {
            log.info("RabbitMQ Publishing: receiverId={}, code={}",
                notificationMessage.getReceiverId(), notificationMessage.getType());

            rabbitTemplate.convertAndSend(EXCHANGE_NAME, ROUTING_KEY, notificationMessage);
        } catch (Exception e) {
            log.error("RabbitMQ 전송 중 에러 발생: {}", e.getMessage());
            // 발생한 예외를 Producer로 던져서 후처리(DB 로그 등) 작성하면 됨
        }
    }
}
