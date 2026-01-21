package com.mango.core.board.service.impl;

import com.mango.core.board.dto.request.CreateBoardRequestDto;
import com.mango.core.board.dto.request.UpdateBoardRequestDto;
import com.mango.core.board.dto.response.CreateBoardResponseDto;
import com.mango.core.board.dto.response.BoardDetailResponseDto;
import com.mango.core.board.dto.response.UpdateBoardResponseDto;
import com.mango.core.board.dto.response.VoteDetailResponseDto;
import com.mango.core.board.entity.Board;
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
import com.mango.core.image.dto.response.BoardItemImageResponseDto;
import com.mango.core.image.entity.Image;
import com.mango.core.image.repository.ImageRepository;
import com.mango.core.user.dto.response.BoardWriterResponseDto;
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
    private final VoteRepository voteRepository;
    private final UserVoteRepository userVoteRepository;
    private final RedisRecentBoardService redisRecentBoardService;
    private final RecentBoardRepository recentBoardRepository;
    private final RedisViewCountService redisViewCountService;

    @Transactional
    @Override
    public CreateBoardResponseDto saveBoard(CreateBoardRequestDto createBoardRequestDto,
        Long userId) {

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.MEMBER_NOT_FOUND, "회원을 찾을 수 없습니다."));

        Category category = categoryRepository.findById(createBoardRequestDto.categoryId())
            .orElseThrow(
                () -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND, "카테고리를 찾을 수 없습니다."));

        Board board = Board.of(createBoardRequestDto.title(), createBoardRequestDto.content(),
            createBoardRequestDto.type(), user, category);
        Vote vote = Vote.builder().board(board).build();

        if (createBoardRequestDto.imageIds() != null && !createBoardRequestDto.imageIds()
            .isEmpty()) {
            List<Image> images = imageRepository.findAllById(createBoardRequestDto.imageIds());
            board.updateImages(images);
        }

        voteRepository.save(vote);
        board = boardRepository.save(board);

        return new CreateBoardResponseDto(board.getId());
    }

    @Transactional
    @Override
    public UpdateBoardResponseDto updateBoard(Long boardId, Long userId,
        UpdateBoardRequestDto updateBoardRequestDto) {

        Board board = boardRepository.findById(boardId)
            .orElseThrow(() -> new CustomException(ErrorCode.POST_NOT_FOUND, "게시글을 찾을 수 없습니다."));

        validateWriter(board, userId);

        board.update(updateBoardRequestDto.title(), updateBoardRequestDto.content());

        if (!Objects.equals(board.getCategory().getId(), updateBoardRequestDto.categoryId())) {
            Category category = categoryRepository.findById(updateBoardRequestDto.categoryId())
                .orElseThrow(
                    () -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND, "카테고리를 찾을 수 없습니다."));

            board.updateCategory(category);
        }

        if (updateBoardRequestDto.imageIds() != null) {
            List<Image> images = imageRepository.findAllById(updateBoardRequestDto.imageIds());
            board.updateImages(images);
        }

        return new UpdateBoardResponseDto(boardId);
    }

    @Transactional
    @Override
    public void deleteBoard(Long boardId, Long userId) {

        Board board = boardRepository.findById(boardId)
            .orElseThrow(() -> new CustomException(ErrorCode.POST_NOT_FOUND, "게시글을 찾을 수 없습니다."));

        validateWriter(board, userId);

        boardRepository.delete(board);
    }

    @Override
    public BoardDetailResponseDto getBoardDetail(Long boardId, Long userId) {
        Board board = boardRepository.findDetailById(boardId)
            .orElseThrow(() -> new CustomException(ErrorCode.POST_NOT_FOUND, "게시글을 찾을 수 없습니다."));

        Long currentViewCount = redisViewCountService.incrementAndViewCount(boardId,
            board.getViewCount());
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

        ListResponseDto<BoardItemImageResponseDto> imageListResponseDto = ListResponseDto.from(
            board.getItemImages().stream()
                .map(img -> new BoardItemImageResponseDto(img.getId(), img.getPath()))
                .toList()
        );

        return new BoardDetailResponseDto(
            board.getId(),
            new CategoryResponseDto(board.getCategory().getId(), board.getCategory().getName()),
            new BoardWriterResponseDto(board.getUser().getId(), board.getUser().getNickname(),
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
