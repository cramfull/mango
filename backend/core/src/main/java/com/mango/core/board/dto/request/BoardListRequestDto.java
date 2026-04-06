package com.mango.core.board.dto.request;

import com.mango.core.board.constant.BoardSortType;
import com.mango.core.board.entity.BoardType;

public record BoardListRequestDto(
    Long cursorId,
    String cursorValue,

    BoardSortType by,
    Integer size,
    BoardType type

) {

    public BoardListRequestDto {
        if (size == null || size < 1) {
            size = 20;
        } else if (size > 50) {
            size = 50;
        }
        if (by == null) {
            by = BoardSortType.LATEST;
        }
    }
}
