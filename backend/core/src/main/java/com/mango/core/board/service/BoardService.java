package com.mango.core.board.service;

import com.mango.core.board.dto.request.CreatePostRequestDto;
import com.mango.core.user.entity.User;

public interface BoardService {

    Long savePost(CreatePostRequestDto createPostRequestDto, Long userId);
}
