package com.mango.auction.chat.repository.query.impl;


import static com.mango.auction.chat.entity.QChatMessage.chatMessage;
import static com.mango.auction.user.entity.QUser.user;

import com.mango.auction.chat.constant.ChatSortType;
import com.mango.auction.chat.dto.request.ChatHistoryRequestDto;
import com.mango.auction.chat.dto.response.ChatHistoryResponseDto;
import com.mango.auction.chat.repository.query.ChatMessageQueryRepository;
import com.querydsl.core.types.Projections;
import com.querydsl.jpa.impl.JPAQueryFactory;
import java.util.List;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
public class ChatMessageQueryRepositoryImpl implements ChatMessageQueryRepository {

    private final JPAQueryFactory queryFactory;

    @Override
    public List<ChatHistoryResponseDto> findAllByRoomIdByCursor(Long roomId, Long sellerId,
        ChatHistoryRequestDto chatHistoryRequestDto) {
        ChatSortType chatSortType = chatHistoryRequestDto.by();

        return queryFactory
            .select(Projections.constructor(ChatHistoryResponseDto.class,
                chatMessage.id,
                chatMessage.user.id,
                chatMessage.user.nickname,
                chatMessage.content,
                chatMessage.createdAt,
                chatMessage.user.id.eq(sellerId)
            ))
            .from(chatMessage)
            .join(chatMessage.user, user)
            .where(
                chatMessage.chatRoom.id.eq(roomId),
                chatHistoryRequestDto.cursorId() == null ? null
                    : chatSortType.getCursorFilter().apply(chatHistoryRequestDto)
            )
            .orderBy(chatSortType.getOrderSpecifier().get())
            .limit(chatHistoryRequestDto.size() + 1)
            .fetch();
    }
}
