package com.mango.auction.chat.service.impl;

import com.mango.auction.auction.entity.Auction;
import com.mango.auction.auction.repository.AuctionRepository;
import com.mango.auction.chat.constant.ChatSortType;
import com.mango.auction.chat.dto.request.ChatHistoryRequestDto;
import com.mango.auction.chat.dto.response.ChatHistoryResponseDto;
import com.mango.auction.chat.repository.ChatMessageRepository;
import com.mango.auction.chat.service.ChatMessageService;
import com.mango.auction.common.dto.CursorInfo;
import com.mango.auction.common.dto.CursorPageResponseDto;
import com.mango.auction.common.dto.SortInfo;
import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import com.mango.auction.user.entity.User;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class ChatMessageServiceImpl implements ChatMessageService {

    private final ChatMessageRepository chatMessageRepository;
    private final AuctionRepository auctionRepository;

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
}
