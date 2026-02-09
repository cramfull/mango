package com.mango.core.board.constant;

import static com.mango.core.board.entity.QBoard.board;

import com.mango.core.board.dto.request.BoardListRequestDto;
import com.mango.core.board.dto.response.BoardListResponseDto;
import com.querydsl.core.types.Order;
import com.querydsl.core.types.OrderSpecifier;
import com.querydsl.core.types.dsl.BooleanExpression;
import java.util.function.Function;
import java.util.function.Supplier;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum BoardSortType {
    LATEST("최신순",
        (dto) -> dto.cursorId() == null ? null : board.id.lt(dto.cursorId()),
        () -> new OrderSpecifier[]{new OrderSpecifier<>(Order.DESC, board.id)},
        (item) -> null),


    OLDEST("오래된 순",
        (dto) -> dto.cursorId() == null ? null : board.id.gt(dto.cursorId()),
        () -> new OrderSpecifier[]{new OrderSpecifier<>(Order.ASC, board.id)},
        (item) -> null),

    POPULAR("인기순",
        (dto) -> {
            // 커서 값이 없으면 필터 적용 안 함 (첫 페이지)
            if (dto.cursorValue() == null || dto.cursorId() == null) return null;

            double cursorScore = Double.parseDouble(dto.cursorValue());

            return board.popularityScore.lt(cursorScore)
                .or(board.popularityScore.eq(cursorScore).and(board.id.lt(dto.cursorId())));
        },
        () -> new OrderSpecifier[]{
            new OrderSpecifier<>(Order.DESC, board.popularityScore),
            new OrderSpecifier<>(Order.DESC, board.id)
        },
        (item) -> String.valueOf(item.popularityScore()));

    private final String description;
    private final Function<BoardListRequestDto, BooleanExpression> cursorFilter;
    private final Supplier<OrderSpecifier<?>[]> orderSpecifier;
    private final Function<BoardListResponseDto, String> valueExtractor;
}