package com.mango.core.comment.dto.response;

import com.mango.core.user.dto.response.CommentWriterResponseDto;
import java.time.LocalDateTime;

public record BoardCommentResponseDto(
    Long commentId,
    String content,
    Long likeCount,
    Long replyCount,
    boolean isLiked,
    CommentWriterResponseDto writer,
    LocalDateTime createdAt
) {

    public BoardCommentResponseDto(Long commentId, String content, Long likeCount, Long replyCount,
        boolean isLiked,
        Long writerId, String nickname, String profileImage, LocalDateTime createdAt
    ) {
        this(
            commentId,
            content,
            likeCount,
            replyCount,
            isLiked,
            new CommentWriterResponseDto(writerId, nickname, profileImage),
            createdAt
        );
    }
}
