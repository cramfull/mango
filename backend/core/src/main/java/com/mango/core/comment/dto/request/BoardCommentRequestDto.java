package com.mango.core.comment.dto.request;

import com.mango.core.comment.constant.CommentSortType;

public record BoardCommentRequestDto(
    Long cursorId,
    Long cursorValue,
    Integer size,
    CommentSortType by
) {

    public BoardCommentRequestDto {
        if (size == null || size < 1) {
            size = 20;
        } else if (size > 50) {
            size = 50;
        }
        if (by == null) {
            by = CommentSortType.LATEST;
        }
    }
}
