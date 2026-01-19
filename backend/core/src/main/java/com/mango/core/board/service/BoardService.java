package com.mango.core.board.service;

import com.mango.core.board.dto.request.CreatePostRequestDto;
import com.mango.core.board.dto.response.CreatePostResponseDto;
import com.mango.core.user.entity.User;

public interface BoardService {

    CreatePostResponseDto savePost(CreatePostRequestDto createPostRequestDto, Long userId);
}
