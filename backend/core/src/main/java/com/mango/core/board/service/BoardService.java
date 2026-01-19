package com.mango.core.board.service;

import com.mango.core.board.dto.request.CreatePostRequestDto;
import com.mango.core.board.dto.request.UpdatePostRequestDto;
import com.mango.core.board.dto.response.CreatePostResponseDto;
import com.mango.core.board.dto.response.UpdatePostResponseDto;
import com.mango.core.user.entity.User;

public interface BoardService {

    CreatePostResponseDto savePost(CreatePostRequestDto createPostRequestDto, Long userId);

    UpdatePostResponseDto updatePost(Long boardId, Long userId,
        UpdatePostRequestDto updatePostRequestDto);

    void deletePost(Long boardId, Long userId);
}
