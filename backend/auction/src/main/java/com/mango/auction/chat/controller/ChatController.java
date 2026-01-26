package com.mango.auction.chat.controller;

import com.mango.auction.chat.dto.request.ChatRequestDto;
import com.mango.auction.chat.dto.response.ChatResponseDto;
import com.mango.auction.chat.dto.response.ErrorResponseDto;
import com.mango.auction.chat.service.ChatMessageService;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageExceptionHandler;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
@RequiredArgsConstructor
public class ChatController {

    private final ChatMessageService chatMessageService;
    private final SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/chat/room/{roomId}")
    public void sendMessage(
        @DestinationVariable Long roomId,
        ChatRequestDto chatRequestDto,
        SimpMessageHeaderAccessor accessor) {

        Long userId = (Long) accessor.getSessionAttributes().get("userId");
        String nickname = (String) accessor.getSessionAttributes().get("nickname");

        ChatResponseDto responseDto = chatMessageService.saveAndConvert(roomId, userId, nickname,
            chatRequestDto);

        messagingTemplate.convertAndSend("/subscribe/auctions/" + roomId, responseDto);
    }

    @MessageExceptionHandler
    public void handleException(Exception e, SimpMessageHeaderAccessor accessor) {
        Long userId = (Long) accessor.getSessionAttributes().get("userId");

        ErrorResponseDto errorDto = new ErrorResponseDto(
            "CHAT_ERROR",
            e.getMessage(),
            LocalDateTime.now()
        );

        messagingTemplate.convertAndSendToUser(userId.toString(), "/queue/errors", errorDto);
    }
}
