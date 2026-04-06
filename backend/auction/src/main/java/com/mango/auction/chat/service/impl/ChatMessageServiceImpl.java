package com.mango.auction.chat.service.impl;

import com.mango.auction.auction.entity.Auction;
import com.mango.auction.auction.repository.AuctionRepository;
import com.mango.auction.chat.constant.ChatConstants;
import com.mango.auction.chat.constant.ChatSortType;
import com.mango.auction.chat.dto.request.ChatHistoryRequestDto;
import com.mango.auction.chat.dto.request.ChatRequestDto;
import com.mango.auction.chat.dto.response.ChatHistoryResponseDto;
import com.mango.auction.chat.dto.response.ChatResponseDto;
import com.mango.auction.chat.entity.ChatMessage;
import com.mango.auction.chat.entity.ChatRoom;
import com.mango.auction.chat.repository.ChatMessageRepository;
import com.mango.auction.chat.repository.ChatRoomRepository;
import com.mango.auction.chat.service.ChatMessageService;
import com.mango.auction.common.dto.CursorInfo;
import com.mango.auction.common.dto.CursorPageResponseDto;
import com.mango.auction.common.dto.SortInfo;
import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import com.mango.auction.user.entity.User;
import com.mango.auction.user.repository.UserRepository;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.TimeUnit;
import lombok.RequiredArgsConstructor;
import org.redisson.api.RBucket;
import org.redisson.api.RRateLimiter;
import org.redisson.api.RateIntervalUnit;
import org.redisson.api.RateType;
import org.redisson.api.RedissonClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class ChatMessageServiceImpl implements ChatMessageService {

    private final ChatMessageRepository chatMessageRepository;
    private final AuctionRepository auctionRepository;
    private final ChatRoomRepository chatRoomRepository;
    private final UserRepository userRepository;
    private final RedissonClient redissonClient;

    @Transactional
    @Override
    public ChatResponseDto saveAndConvert(Long auctionId, Long userId, String nickname,
        ChatRequestDto chatRequestDto) {

        ChatRoom chatRoom = chatRoomRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.CHAT_ROOM_NOT_FOUND));

        if (!chatRoom.isActive()) {
            throw new CustomException(ErrorCode.BAD_REQUEST, "종료된 경매의 채팅방에는 메시지를 보낼 수 없습니다.");
        }

        User user = userRepository.getReferenceById(userId);

        ChatMessage chatMessage = ChatMessage.builder()
            .chatRoom(chatRoom)
            .user(user)
            .content(chatRequestDto.content())
            .build();

        chatMessageRepository.save(chatMessage);

        return new ChatResponseDto(
            chatMessage.getId(),
            auctionId,
            userId,
            nickname,
            chatMessage.getContent(),
            chatMessage.getCreatedAt(),
            chatRoom.getAuction().getUser().getId().equals(userId),
            "TALK",
            null
        );
    }

    @Override
    public CursorPageResponseDto<ChatHistoryResponseDto> getChatHistory(Long roomId,
        ChatHistoryRequestDto chatHistoryRequestDto) {

        Auction auction = auctionRepository.findById(roomId)
            .orElseThrow(
                () -> new CustomException(ErrorCode.AUCTION_NOT_FOUND, "경매 정보를 찾을 수 없습니다."));

        Long sellerId = auction.getUser().getId();

        List<ChatHistoryResponseDto> contents = chatMessageRepository.findAllByRoomIdByCursor(
            roomId, sellerId, chatHistoryRequestDto);

        boolean hasNext = contents.size() > chatHistoryRequestDto.size();
        if (hasNext) {
            contents.remove(chatHistoryRequestDto.size().intValue());
        }

        Long nextCursorId = null;
        if (hasNext && !contents.isEmpty()) {
            nextCursorId = contents.get(contents.size() - 1).messageId();
        }

        if (chatHistoryRequestDto.by() == ChatSortType.UP) {
            contents = new ArrayList<>(contents);
            Collections.reverse(contents);
        }

        return CursorPageResponseDto.of(
            CursorInfo.of(hasNext, nextCursorId, null),
            new SortInfo(chatHistoryRequestDto.by().name(), "SERVER_DEFAULT"),
            contents
        );
    }

    @Override
    public long getRetrySeconds(Long userId) {
        String blockKey = ChatConstants.CHAT_USER_BLOCK_PREFIX + userId;
        
        // 1. 차단 확인
        RBucket<String> blockBucket = redissonClient.getBucket(blockKey);
        long messageTtl = blockBucket.remainTimeToLive();
        if (messageTtl > 0) {
            return messageTtl / 1000;
        }

        String rateKey = ChatConstants.CHAT_USER_LIMITER_PREFIX + userId;
        RRateLimiter rateLimiter = redissonClient.getRateLimiter(rateKey);

        // 2. RateLimiter 설정 (3개 / 5초)
        rateLimiter.trySetRate(RateType.OVERALL, 3, 5, RateIntervalUnit.SECONDS);
        rateLimiter.expire(Duration.ofHours(1));

        // 3. 토큰 획득 시도
        if (!rateLimiter.tryAcquire()) {
            // 실패 시 10초 차단
            blockBucket.set("BLOCKED", Duration.ofSeconds(10));
            return 10;
        }

        return 0;
    }
}
