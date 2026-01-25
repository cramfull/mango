package com.mango.auction.chat.constant;

import static com.mango.auction.chat.entity.QChatMessage.chatMessage;

import com.mango.auction.chat.dto.request.ChatHistoryRequestDto;
import com.querydsl.core.types.Order;
import com.querydsl.core.types.OrderSpecifier;
import com.querydsl.core.types.dsl.BooleanExpression;
import java.util.function.Function;
import java.util.function.Supplier;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum ChatSortType {
    UP("이전 메시지 조회",
        (dto) -> chatMessage.id.lt(dto.cursorId()),
        () -> new OrderSpecifier[]{new OrderSpecifier<>(Order.DESC, chatMessage.id)}),

    DOWN("다음 메시지 조회",
        (dto) -> chatMessage.id.gt(dto.cursorId()),
        () -> new OrderSpecifier[]{new OrderSpecifier<>(Order.ASC, chatMessage.id)});

    private final String description;
    private final Function<ChatHistoryRequestDto, BooleanExpression> cursorFilter;
    private final Supplier<OrderSpecifier<?>[]> orderSpecifier;
}