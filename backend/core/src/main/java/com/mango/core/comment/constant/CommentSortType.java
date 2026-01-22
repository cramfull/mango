package com.mango.core.comment.constant;

import static com.mango.core.comment.entity.QComment.comment;

import com.mango.core.comment.dto.request.BoardCommentRequestDto;
import com.querydsl.core.types.Order;
import com.querydsl.core.types.OrderSpecifier;
import com.querydsl.core.types.dsl.BooleanExpression;
import java.util.function.Function;
import java.util.function.Supplier;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum CommentSortType {
    LATEST("최신순",
        (dto) -> comment.id.lt(dto.cursorId()),
        () -> new OrderSpecifier[]{new OrderSpecifier<>(Order.DESC, comment.id)}),

    OLDEST("오래된 순",
        (dto) -> comment.id.gt(dto.cursorId()),
        () -> new OrderSpecifier[]{new OrderSpecifier<>(Order.ASC, comment.id)}),

    LIKE("인기순",
        (dto) -> {
            if (dto.cursorValue() == null) return null;
            return comment.likesTotalCount.lt(dto.cursorValue())
                .or(comment.likesTotalCount.eq(dto.cursorValue()).and(comment.id.lt(dto.cursorId())));
        },
        () -> new OrderSpecifier[]{
            new OrderSpecifier<>(Order.DESC, comment.likesTotalCount),
            new OrderSpecifier<>(Order.DESC, comment.id)
        });
    private final String description;
    private final Function<BoardCommentRequestDto, BooleanExpression> cursorFilter;
    private final Supplier<OrderSpecifier<?>[]> orderSpecifier;
}
