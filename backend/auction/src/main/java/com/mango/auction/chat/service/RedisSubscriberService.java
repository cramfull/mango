package com.mango.auction.chat.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mango.auction.chat.dto.response.ChatResponseDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
@Slf4j
@RequiredArgsConstructor
public class RedisSubscriberService {

    private final ObjectMapper objectMapper;
    private final SimpMessagingTemplate messagingTemplate;

    public void sendMessage(String publishMessage){
        try {
            ChatResponseDto chatMessage = objectMapper.readValue(publishMessage, ChatResponseDto.class);

            messagingTemplate.convertAndSend("/subscribe/auctions/" + chatMessage.roomId(), chatMessage);
        } catch (Exception e) {
            log.error("Redis Subscriber Error: {}", e.getMessage());
        }
    }
}
