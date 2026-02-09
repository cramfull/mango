package com.mango.core.comment.dto.request;

public record CommentReplyRequestDto(
    Long cursorId,
    Integer size
) {

    public CommentReplyRequestDto {
        if (size == null || size < 1) {
            size = 20;
        } else if (size > 50) {
            size = 50;
        }
    }
}
