package com.mango.core.board.service.impl;

import com.mango.core.board.dto.request.CreatePostRequestDto;
import com.mango.core.board.dto.response.CreatePostResponseDto;
import com.mango.core.board.entity.Board;
import com.mango.core.board.repository.BoardRepository;
import com.mango.core.board.service.BoardService;
import com.mango.core.category.entity.Category;
import com.mango.core.category.repository.CategoryRepository;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import com.mango.core.user.entity.User;
import com.mango.core.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// TODO. UserDetails를 어떻게 구현하는 지에 따라 User를 조회할 지 SecurityContext에서 꺼내쓸지 다름.

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class BoardServiceImpl implements BoardService {

    private final BoardRepository boardRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    @Transactional
    @Override
    public CreatePostResponseDto savePost(CreatePostRequestDto createPostRequestDto, Long userId) {

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.MEMBER_NOT_FOUND, "회원을 찾을 수 없습니다."));

        Category category = categoryRepository.findById(createPostRequestDto.categoryId())
            .orElseThrow(
                () -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND, "카테고리를 찾을 수 없습니다."));

        Board board = boardRepository.save(Board.of(createPostRequestDto, user, category));

        return new CreatePostResponseDto(board.getId());
    }
}
