package com.mango.core.comment.service;

import com.mango.core.comment.dto.request.CreateCommentRequestDto;
import com.mango.core.comment.dto.response.CreateCommentResponseDto;

public interface CommentService {

    CreateCommentResponseDto saveComment(CreateCommentRequestDto createCommentRequestDto,
        Long userId);
}
