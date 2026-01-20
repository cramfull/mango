package com.mango.core.board.service.impl;

import com.mango.core.board.dto.request.CreatePostRequestDto;
import com.mango.core.board.dto.request.UpdatePostRequestDto;
import com.mango.core.board.dto.response.CreatePostResponseDto;
import com.mango.core.board.dto.response.PostDetailResponseDto;
import com.mango.core.board.dto.response.RecentPostResponseDto;
import com.mango.core.board.dto.response.UpdatePostResponseDto;
import com.mango.core.board.dto.response.VoteDetailResponseDto;
import com.mango.core.board.entity.Board;
import com.mango.core.board.entity.RecentBoard;
import com.mango.core.board.entity.UserVote;
import com.mango.core.board.entity.Vote;
import com.mango.core.board.repository.BoardRepository;
import com.mango.core.board.repository.RecentBoardRepository;
import com.mango.core.board.repository.UserVoteRepository;
import com.mango.core.board.repository.VoteRepository;
import com.mango.core.board.service.BoardService;
import com.mango.core.board.service.RedisRecentBoardService;
import com.mango.core.board.service.RedisViewCountService;
import com.mango.core.category.dto.response.CategoryResponseDto;
import com.mango.core.category.entity.Category;
import com.mango.core.category.repository.CategoryRepository;
import com.mango.core.common.dto.ListResponseDto;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import com.mango.core.image.dto.response.PostItemImageResponseDto;
import com.mango.core.image.entity.Image;
import com.mango.core.image.repository.ImageRepository;
import com.mango.core.user.dto.response.PostWriterResponseDto;
import com.mango.core.user.entity.User;
import com.mango.core.user.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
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
    private final VoteRepository voteRepository;
    private final UserVoteRepository userVoteRepository;
    private final RedisRecentBoardService redisRecentBoardService;
    private final RecentBoardRepository recentBoardRepository;
    private final RedisViewCountService redisViewCountService;

    @Transactional
    @Override
    public CreatePostResponseDto savePost(CreatePostRequestDto createPostRequestDto, Long userId) {

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.MEMBER_NOT_FOUND, "회원을 찾을 수 없습니다."));

        Category category = categoryRepository.findById(createPostRequestDto.categoryId())
            .orElseThrow(
                () -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND, "카테고리를 찾을 수 없습니다."));

        Board board = Board.of(createPostRequestDto, user, category);
        Vote vote = Vote.builder().board(board).build();

        if (createPostRequestDto.imageIds() != null && !createPostRequestDto.imageIds().isEmpty()) {
            List<Image> images = imageRepository.findAllById(createPostRequestDto.imageIds());
            board.updateImages(images);
        }

        voteRepository.save(vote);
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

    @Override
    public PostDetailResponseDto getPostDetail(Long boardId, Long userId) {
        Board board = boardRepository.findDetailById(boardId)
            .orElseThrow(() -> new CustomException(ErrorCode.POST_NOT_FOUND, "게시글을 찾을 수 없습니다."));

        Long currentViewCount = redisViewCountService.incrementAndViewCount(boardId, board.getViewCount());
        redisRecentBoardService.addRecentBoardView(userId, boardId);

        Vote vote = voteRepository.findByBoardId(boardId).orElse(null);

        VoteDetailResponseDto voteDetailResponseDto = null;

        if (vote != null) {
            Boolean myChoice = userVoteRepository.findByUserIdAndVoteId(userId, vote.getId())
                .map(UserVote::isChoice)
                .orElse(null);

            long totalCount = userVoteRepository.countByVoteId(vote.getId());
            long agreeCount = userVoteRepository.countByVoteIdAndChoice(vote.getId(), true);
            long disagreeCount = totalCount - agreeCount;

            voteDetailResponseDto = new VoteDetailResponseDto(
                vote.getId(),
                totalCount,
                agreeCount,
                disagreeCount,
                myChoice
            );
        }

        ListResponseDto<PostItemImageResponseDto> imageListResponseDto = ListResponseDto.from(
            board.getItemImages().stream()
                .map(img -> new PostItemImageResponseDto(img.getId(), img.getPath()))
                .toList()
        );

        return new PostDetailResponseDto(
            board.getId(),
            new CategoryResponseDto(board.getCategory().getId(), board.getCategory().getName()),
            new PostWriterResponseDto(board.getUser().getId(), board.getUser().getNickname(),
                board.getUser().getProfileImage()),
            board.getTitle(),
            board.getContent(),
            board.getType(),
            currentViewCount,
            imageListResponseDto,
            voteDetailResponseDto,
            board.getCreatedAt(),
            board.getModifiedAt()
        );
    }
    private void validateWriter(Board board, Long userId) {
        if (!board.getUser().getId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN, "해당 게시글에 대한 권한이 없습니다.");
        }
    }
}
