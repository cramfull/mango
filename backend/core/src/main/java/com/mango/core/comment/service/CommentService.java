package com.mango.core.comment.service;

import com.mango.core.comment.dto.request.CreateCommentRequestDto;
import com.mango.core.comment.dto.request.UpdateCommentRequestDto;
import com.mango.core.comment.dto.response.CreateCommentResponseDto;
import com.mango.core.comment.dto.response.UpdateCommentResponseDto;

public interface CommentService {

    CreateCommentResponseDto saveComment(CreateCommentRequestDto createCommentRequestDto,
        Long userId);

    UpdateCommentResponseDto updateComment(Long commentId, UpdateCommentRequestDto updateCommentRequestDto, Long userId);

    void deleteComment(Long commentId, Long userId);
}
