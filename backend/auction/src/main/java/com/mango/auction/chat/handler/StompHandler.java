package com.mango.auction.chat.handler;

import com.mango.auction.chat.entity.ChatRoom;
import com.mango.auction.chat.repository.ChatRoomRepository;
import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class StompHandler implements ChannelInterceptor {

    private final ChatRoomRepository chatRoomRepository;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(message);
        Long userId = (Long) accessor.getSessionAttributes().get("userId");

        if (StompCommand.SUBSCRIBE == accessor.getCommand()) {
            String destination = accessor.getDestination();

            if (destination.startsWith("/subscribe/auctions/")) {
                Long roomId = parseRoomId(destination);

                boolean isActive = chatRoomRepository.findById(roomId)
                    .map(ChatRoom::isActive)
                    .orElseThrow(() -> new CustomException(ErrorCode.CHAT_ROOM_NOT_FOUND));
                if (!isActive) {
                    log.warn("채팅 구독 거부 : 종료된 경매방 - 유저 {}, 방 {}", userId, roomId);
                    throw new CustomException(ErrorCode.ALREADY_EXPIRED_AUCTION);
                }
                log.info("구독 성공 : 유저 {} -> 방 {}", userId, roomId);
            }
        }

        if (StompCommand.DISCONNECT == accessor.getCommand()) {
            log.info("소켓 연결 종료 : 유저 {}", userId);
        }
        return message;
    }

    private Long parseRoomId(String destination) {
        try {
            return Long.parseLong(destination.substring(destination.lastIndexOf("/") + 1));
        } catch (NumberFormatException e) {
            throw new CustomException(ErrorCode.BAD_REQUEST, "잘못된 방 번호 형식입니다.");
        }
    }
}
