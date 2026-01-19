package com.mango.core.board.service.impl;

import com.mango.core.board.dto.request.CreatePostRequestDto;
import com.mango.core.board.dto.request.UpdatePostRequestDto;
import com.mango.core.board.dto.response.CreatePostResponseDto;
import com.mango.core.board.dto.response.UpdatePostResponseDto;
import com.mango.core.board.entity.Board;
import com.mango.core.board.repository.BoardRepository;
import com.mango.core.board.service.BoardService;
import com.mango.core.category.entity.Category;
import com.mango.core.category.repository.CategoryRepository;
import com.mango.core.comment.repository.CommentRepository;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import com.mango.core.image.entity.Image;
import com.mango.core.image.repository.ImageRepository;
import com.mango.core.user.entity.User;
import com.mango.core.user.repository.UserRepository;
import java.util.List;
import java.util.Objects;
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
    private final ImageRepository imageRepository;
    private final CommentRepository commentRepository;

    @Transactional
    @Override
    public CreatePostResponseDto savePost(CreatePostRequestDto createPostRequestDto, Long userId) {

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.MEMBER_NOT_FOUND, "회원을 찾을 수 없습니다."));

        Category category = categoryRepository.findById(createPostRequestDto.categoryId())
            .orElseThrow(
                () -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND, "카테고리를 찾을 수 없습니다."));

        Board board = Board.of(createPostRequestDto, user, category);

        if (createPostRequestDto.imageIds() != null && !createPostRequestDto.imageIds().isEmpty()) {
            List<Image> images = imageRepository.findAllById(createPostRequestDto.imageIds());
            board.updateImages(images);
        }

        board = boardRepository.save(board);

        return new CreatePostResponseDto(board.getId());
    }

    @Transactional
    @Override
    public UpdatePostResponseDto updatePost(Long boardId, Long userId,
        UpdatePostRequestDto updatePostRequestDto) {

        Board board = boardRepository.findById(boardId)
            .orElseThrow(() -> new CustomException(ErrorCode.POST_NOT_FOUND, "게시글을 찾을 수 없습니다."));

        validateWriter(board, userId);

        board.update(updatePostRequestDto);

        if (!Objects.equals(board.getCategory().getId(), updatePostRequestDto.categoryId())) {
            Category category = categoryRepository.findById(updatePostRequestDto.categoryId())
                .orElseThrow(
                    () -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND, "카테고리를 찾을 수 없습니다."));

            board.updateCategory(category);
        }

        if (updatePostRequestDto.imageIds() != null) {
            List<Image> images = imageRepository.findAllById(updatePostRequestDto.imageIds());
            board.updateImages(images);
        }

        return new UpdatePostResponseDto(boardId);
    }

    @Transactional
    @Override
    public void deletePost(Long boardId, Long userId) {

        Board board = boardRepository.findById(boardId)
            .orElseThrow(() -> new CustomException(ErrorCode.POST_NOT_FOUND, "게시글을 찾을 수 없습니다."));

        validateWriter(board, userId);

        boardRepository.delete(board);
    }

    private void validateWriter(Board board, Long userId) {
        if (!board.getUser().getId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN, "해당 게시글에 대한 권한이 없습니다.");
        }
    }
}
