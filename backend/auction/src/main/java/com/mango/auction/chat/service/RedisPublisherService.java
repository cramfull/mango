package com.mango.auction.chat.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mango.auction.chat.constant.ChatConstants;
import com.mango.auction.chat.dto.response.ChatResponseDto;
import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RedisPublisherService {

    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper;
    public void publish(Long roomId, ChatResponseDto message) {
        try {
            String topic = ChatConstants.CHAT_ROOM_PREFIX + roomId;

            String jsonMessage = objectMapper.writeValueAsString(message);

            redisTemplate.convertAndSend(topic, jsonMessage);
        } catch (JsonProcessingException e) {
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR, "메시지 직렬화 실패");
        }
    }
}
