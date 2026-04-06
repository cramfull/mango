package com.mango.core.comment.service;

import com.mango.core.comment.dto.request.BoardCommentRequestDto;
import com.mango.core.comment.dto.request.CommentReplyRequestDto;
import com.mango.core.comment.dto.request.CreateCommentRequestDto;
import com.mango.core.comment.dto.request.UpdateCommentRequestDto;
import com.mango.core.comment.dto.response.BoardCommentResponseDto;
import com.mango.core.comment.dto.response.CommentCountResponseDto;
import com.mango.core.comment.dto.response.CommentLikeResponseDto;
import com.mango.core.comment.dto.response.CommentReplyResponseDto;
import com.mango.core.comment.dto.response.CreateCommentResponseDto;
import com.mango.core.comment.dto.response.UpdateCommentResponseDto;
import com.mango.core.common.dto.CursorPageResponseDto;

public interface CommentService {

    CreateCommentResponseDto saveComment(CreateCommentRequestDto createCommentRequestDto,
        Long userId);

    UpdateCommentResponseDto updateComment(Long commentId,
        UpdateCommentRequestDto updateCommentRequestDto, Long userId);

    void deleteComment(Long commentId, Long userId);

    CommentLikeResponseDto likeComment(Long commentId, Long userId);

    CommentLikeResponseDto deleteLikeComment(Long commentId, Long userId);

    CursorPageResponseDto<BoardCommentResponseDto> getComments(Long boardId,
        BoardCommentRequestDto boardCommentRequestDto, Long userId);

    CommentCountResponseDto countComment(Long boardId);

    CursorPageResponseDto<CommentReplyResponseDto> getReplies(Long parentId,
        CommentReplyRequestDto commentReplyRequestDto, Long userId);
}
