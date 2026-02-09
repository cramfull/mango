package com.mango.core.comment.dto.response;

import com.mango.core.user.dto.response.CommentWriterResponseDto;
import java.time.LocalDateTime;

public record CommentReplyResponseDto(
    Long commentId,
    String content,
    Long likeCount,
    boolean isLiked,
    CommentWriterResponseDto writer,
    LocalDateTime createdAt
) {

    public CommentReplyResponseDto(Long commentId, String content, Long likeCount, boolean isLiked,
        Long userId, String nickname, String profileImage, LocalDateTime createdAt) {

        this(commentId, content, likeCount, isLiked,
            new CommentWriterResponseDto(userId, nickname, profileImage), createdAt);
    }
}
