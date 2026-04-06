package com.mango.auction.chat.controller;

import com.mango.auction.chat.dto.request.ChatRequestDto;
import com.mango.auction.chat.dto.response.ChatResponseDto;
import com.mango.auction.chat.dto.response.ErrorResponseDto;
import com.mango.auction.chat.service.ChatMessageService;
import com.mango.auction.chat.service.RedisPublisherService;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import jakarta.validation.Valid;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageExceptionHandler;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.support.MethodArgumentNotValidException;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
public class ChatController {

    private final ChatMessageService chatMessageService;
    private final SimpMessagingTemplate messagingTemplate;
    private final RedisPublisherService redisPublisherService;

    @MessageMapping("/chat/room/{roomId}")
    public void sendMessage(
        @DestinationVariable Long roomId,
        @Valid ChatRequestDto chatRequestDto,
        SimpMessageHeaderAccessor accessor) {

        Long userId = (Long) accessor.getSessionAttributes().get("userId");
        String nickname = (String) accessor.getSessionAttributes().get("nickname");

        long retryAfter = chatMessageService.getRetrySeconds(userId);
        if (retryAfter > 0) {
            sendErrorMessage(userId, "TOO_MANY_REQUESTS", "메시지 전송이 너무 빠릅니다.", (int) retryAfter);
            return;
        }
        ChatResponseDto responseDto = chatMessageService.saveAndConvert(roomId, userId, nickname,
            chatRequestDto);

        redisPublisherService.publish(roomId, responseDto);
    }

    private void sendErrorMessage(Long userId, String errorCode, String errorMessage, Integer retryAfter) {
        ErrorResponseDto errorDto = new ErrorResponseDto(
            errorCode,
            errorMessage,
            LocalDateTime.now(),
            retryAfter
        );
        messagingTemplate.convertAndSendToUser(userId.toString(), "/queue/errors", errorDto);
    }

    @MessageExceptionHandler(MethodArgumentNotValidException.class)
    public void handleValidationException(MethodArgumentNotValidException e, SimpMessageHeaderAccessor accessor) {
        Long userId = (Long) accessor.getSessionAttributes().get("userId");
        String errorMessage = e.getBindingResult().getFieldError().getDefaultMessage();
        sendErrorMessage(userId, "INVALID_CHAT_MESSAGE", errorMessage, null);
    }

    @MessageExceptionHandler
    public void handleException(Exception e, SimpMessageHeaderAccessor accessor) {
        Long userId = (Long) accessor.getSessionAttributes().get("userId");

        ErrorResponseDto errorDto = new ErrorResponseDto(
            "CHAT_ERROR",
            e.getMessage(),
            LocalDateTime.now(),
            null
        );

        messagingTemplate.convertAndSendToUser(userId.toString(), "/queue/errors", errorDto);
    }
}
