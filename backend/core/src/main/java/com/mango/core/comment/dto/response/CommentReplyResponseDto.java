package com.mango.core.comment.dto.response;

import java.time.LocalDateTime;

public record CommentReplyResponseDto(
    Long commentId,
    String content,
    Long likeCount,
    Long writerId,
    String nickname,
    String profileImage,
    LocalDateTime createdAt
) {

}
