package com.mango.core.board.service.impl;

import com.mango.core.board.constant.BoardSortType;
import com.mango.core.board.dto.request.BoardListRequestDto;
import com.mango.core.board.dto.request.CreateBoardRequestDto;
import com.mango.core.board.dto.request.UpdateBoardRequestDto;
import com.mango.core.board.dto.response.BoardDetailResponseDto;
import com.mango.core.board.dto.response.BoardListResponseDto;
import com.mango.core.board.dto.response.CreateBoardResponseDto;
import com.mango.core.board.dto.response.RecentBoardResponseDto;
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
import com.mango.core.common.dto.CursorInfo;
import com.mango.core.common.dto.CursorPageResponseDto;
import com.mango.core.common.dto.ListResponseDto;
import com.mango.core.common.dto.SortInfo;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import com.mango.core.media.client.MediaServiceClient;
import com.mango.core.media.dto.response.BoardMediaResponseDto;
import com.mango.core.media.dto.response.MediaResponseDto;
import com.mango.core.media.entity.Media;
import com.mango.core.media.entity.MediaStatus;
import com.mango.core.media.repository.ItemMediaRepository;
import com.mango.core.media.repository.MediaRepository;
import com.mango.core.shorts.dto.request.ItemRecommendRequestDto;
import com.mango.core.shorts.dto.request.ItemRecommendRequestDto.ItemType;
import com.mango.core.shorts.dto.request.ItemRecommendRequestDto.SubType;
import com.mango.core.shorts.service.RecommendService;
import com.mango.core.user.dto.response.BoardWriterResponseDto;
import com.mango.core.user.entity.User;
import com.mango.core.user.repository.UserRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;


@Slf4j
@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class BoardServiceImpl implements BoardService {

    private final BoardRepository boardRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final MediaRepository mediaRepository;
    private final VoteRepository voteRepository;
    private final UserVoteRepository userVoteRepository;
    private final RedisRecentBoardService redisRecentBoardService;
    private final RecentBoardRepository recentBoardRepository;
    private final RedisViewCountService redisViewCountService;
    private final ItemMediaRepository itemMediaRepository;
    private final MediaServiceClient mediaServiceClient;
    private final RecommendService recommendService;

    @Transactional
    @Override
    public CreateBoardResponseDto saveBoard(CreateBoardRequestDto createBoardRequestDto,
        Long userId) {

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        Category category = categoryRepository.findById(createBoardRequestDto.categoryId())
            .orElseThrow(
                () -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND));

        List<Long> mediaIds = createBoardRequestDto.mediaIds();
        if (mediaIds != null && !mediaIds.isEmpty()) {
            // 1. 미디어 서버에서 정보 조회 (존재 확인 포함)
            List<MediaResponseDto> mediaInfoList =
                mediaServiceClient.getMediaList(mediaIds).getData();

            if (mediaInfoList == null || mediaInfoList.size() != mediaIds.size()) {
                throw new CustomException(ErrorCode.MEDIA_NOT_FOUND);
            }

            for (MediaResponseDto mediaInfo : mediaInfoList) {
                // 2. 소유권 검사
                if (!mediaInfo.userId().equals(userId)) {
                    throw new CustomException(ErrorCode.MEDIA_ACCESS_DENIED);
                }

                // 3. 상태 확인
                if (mediaInfo.status() == MediaStatus.FAILED ||
                    mediaInfo.status() == MediaStatus.PENDING) {
                    throw new CustomException(ErrorCode.MEDIA_NOT_PROCESSABLE);
                }

                // 4. 중복 연결 방지
                if (itemMediaRepository.existsByMediaId(mediaInfo.id())) {
                    throw new CustomException(ErrorCode.MEDIA_ALREADY_LINKED);
                }
            }
        }

        Board board = Board.of(createBoardRequestDto.title(), createBoardRequestDto.content(),
            createBoardRequestDto.type(), user, category);
        Vote vote = Vote.builder().board(board).build();

        if (mediaIds != null && !mediaIds.isEmpty()) {
            List<Media> mediaList = mediaRepository.findAllById(mediaIds);

            Map<Long, Media> mediaMap = mediaList.stream()
                .collect(Collectors.toMap(Media::getId, media -> media,
                    (existing, replacement) -> existing));
            List<Media> orderedMediaList = mediaIds.stream()
                .map(mediaMap::get)
                .filter(Objects::nonNull)
                .toList();

            board.updateMedia(orderedMediaList);

            // 이미 완료/실패된 미디어가 있는지 체크하여 동기화
            long actualCompletedCount = orderedMediaList.stream()
                .filter(m -> m.getStatus() == MediaStatus.COMPLETED)
                .count();

            long actualFailedCount = orderedMediaList.stream()
                .filter(m -> m.getStatus() == MediaStatus.FAILED)
                .count();

            if (actualCompletedCount > 0 || actualFailedCount > 0) {
                board.reconcileMediaStatus((int) actualCompletedCount, (int) actualFailedCount);
            }
        } else {
            board.updateMedia(null); // 미디어가 없으면 완료 처리 및 카운트 0
        }

        board = boardRepository.save(board);
        voteRepository.save(vote);

        recommendService.sendToVectorDbAsync(
            new ItemRecommendRequestDto(
                board.getId(),
                ItemType.BOARD,
                SubType.valueOf(board.getType().name()),
                board.getTitle(),
                board.getContent(),
                board.getCategory().getName(),
                userId
            )
        );
        return new CreateBoardResponseDto(board.getId());
    }

    @Transactional
    @Override
    public UpdateBoardResponseDto updateBoard(Long boardId, Long userId,
        UpdateBoardRequestDto updateBoardRequestDto) {

        Board board = boardRepository.findById(boardId)
            .orElseThrow(() -> new CustomException(ErrorCode.BOARD_NOT_FOUND));

        validateWriter(board, userId);

        board.update(updateBoardRequestDto.title(), updateBoardRequestDto.content());

        if (updateBoardRequestDto.categoryId() != null &&
            !Objects.equals(board.getCategory().getId(), updateBoardRequestDto.categoryId())) {
            Category category = categoryRepository.findById(updateBoardRequestDto.categoryId())
                .orElseThrow(
                    () -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND));

            board.updateCategory(category);
        }

        board.updateType(updateBoardRequestDto.type());

        if (updateBoardRequestDto.mediaIds() != null) {
            List<Long> newMediaIds = updateBoardRequestDto.mediaIds();
            List<Long> oldMediaIds = board.getItemMedia().stream()
                .map(m -> m.getMedia().getId())
                .toList();

            // 신규 추가된 미디어 추출
            List<Long> addedMediaIds = newMediaIds.stream()
                .filter(id -> !oldMediaIds.contains(id))
                .toList();

            if (!addedMediaIds.isEmpty()) {
                // 무결성 검증
                List<MediaResponseDto> mediaInfoList =
                    mediaServiceClient.getMediaList(addedMediaIds).getData();

                if (mediaInfoList == null || mediaInfoList.size() != addedMediaIds.size()) {
                    throw new CustomException(ErrorCode.MEDIA_NOT_FOUND);
                }

                for (MediaResponseDto mediaInfo : mediaInfoList) {
                    if (!mediaInfo.userId().equals(userId)) {
                        throw new CustomException(ErrorCode.MEDIA_ACCESS_DENIED);
                    }
                    if (mediaInfo.status() == MediaStatus.FAILED ||
                        mediaInfo.status() == MediaStatus.PENDING) {
                        throw new CustomException(ErrorCode.MEDIA_NOT_PROCESSABLE);
                    }
                    if (itemMediaRepository.existsByMediaId(mediaInfo.id())) {
                        throw new CustomException(ErrorCode.MEDIA_ALREADY_LINKED);
                    }
                }
            }

            // 제거된 미디어 추출
            List<Long> removedMediaIds = oldMediaIds.stream()
                .filter(id -> !newMediaIds.contains(id))
                .toList();

            if (!removedMediaIds.isEmpty()) {
                TransactionSynchronizationManager.registerSynchronization(
                    new TransactionSynchronization() {
                        @Override
                        public void afterCommit() {
                            try {
                                mediaServiceClient.deleteMediaList(removedMediaIds);
                            } catch (Exception e) {
                                log.warn(
                                    "게시글 수정 중 미디어 삭제 요청 실패 (After Commit): boardId={}, mediaIds={}",
                                    boardId, removedMediaIds, e);
                            }
                        }
                    });
            }

            List<Media> mediaList = mediaRepository.findAllById(newMediaIds);

            Map<Long, Media> mediaMap = mediaList.stream()
                .collect(Collectors.toMap(Media::getId, media -> media,
                    (existing, replacement) -> existing));
            List<Media> orderedMediaList = newMediaIds.stream()
                .map(mediaMap::get)
                .filter(Objects::nonNull)
                .toList();

            board.updateMedia(orderedMediaList);
        }

        recommendService.sendToVectorDbAsync(
            new ItemRecommendRequestDto(
                board.getId(),
                ItemType.BOARD,
                SubType.valueOf(board.getType().name()),
                board.getTitle(),
                board.getContent(),
                board.getCategory().getName(),
                userId
            )
        );

        return new UpdateBoardResponseDto(boardId);
    }

    @Transactional
    @Override
    public void deleteBoard(Long boardId, Long userId) {
        Board board = boardRepository.findById(boardId)
            .orElseThrow(() -> new CustomException(ErrorCode.BOARD_NOT_FOUND));

        validateWriter(board, userId);

        // 미디어 삭제 연동
        List<Long> mediaIds = board.getItemMedia().stream()
            .map(m -> m.getMedia().getId())
            .toList();
        if (!mediaIds.isEmpty()) {
            TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {
                    @Override
                    public void afterCommit() {
                        try {
                            mediaServiceClient.deleteMediaList(mediaIds);
                        } catch (Exception e) {
                            log.warn(
                                "게시글 삭제 후 미디어 삭제 요청 실패 (After Commit): boardId={}, mediaIds={}",
                                boardId, mediaIds, e);
                        }
                    }
                });
        }

        boardRepository.delete(board);

        TransactionSynchronizationManager.registerSynchronization(
            new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    redisRecentBoardService.addToDeletedSet(boardId);
                }
            }
        );

        recommendService.deleteFromVectorDbAsync(board.getType().name(), boardId);
    }

    @Override
    public BoardDetailResponseDto getBoardDetail(Long boardId, Long userId) {
        Board board = boardRepository.findDetailById(boardId)
            .orElseThrow(() -> new CustomException(ErrorCode.BOARD_NOT_FOUND));

        redisViewCountService.incrementViewCount(boardId);
        Long viewCountDelta = redisViewCountService.getViewCountIncrement(boardId);
        Long currentViewCount = board.getViewCount() + viewCountDelta;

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

        // 비동기 상태 불일치 처리
        if (board.getMediaStatus() != MediaStatus.COMPLETED
            && board.getMediaStatus() != MediaStatus.FAILED) {
            long actualCompletedCount = board.getItemMedia().stream()
                .filter(m -> m.getMedia().getStatus() == MediaStatus.COMPLETED)
                .count();

            long actualFailedCount = board.getItemMedia().stream()
                .filter(m -> m.getMedia().getStatus() == MediaStatus.FAILED)
                .count();

            if (actualCompletedCount != board.getCompletedMediaCount() || actualFailedCount > 0) {
                board.reconcileMediaStatus((int) actualCompletedCount, (int) actualFailedCount);
                boardRepository.save(board);
            }
        }

        ListResponseDto<BoardMediaResponseDto> mediaListResponseDto = ListResponseDto.from(
            board.getItemMedia().stream()
                .map(media -> new BoardMediaResponseDto(media.getMedia().getId(),
                    media.getMedia().getPath(),
                    media.getMedia().getThumbnailPath(),
                    media.getMedia().getType() != null ? media.getMedia().getType().name() : null))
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
            mediaListResponseDto,
            board.getMediaStatus().name(),
            board.getTotalMediaCount(),
            board.getCompletedMediaCount(),
            voteDetailResponseDto,
            board.getCreatedAt(),
            board.getModifiedAt(),
            Objects.equals(board.getUser().getId(), userId),
            board.getCommentCount()
        );
    }

    @Override
    public ListResponseDto<RecentBoardResponseDto> getRecentBoards(Long userId) {
        List<Long> recentBoardIdList = new ArrayList<>(
            redisRecentBoardService.getRecentBoardIds(userId));

        if (recentBoardIdList.size() < 20) {
            int limit = 20 - recentBoardIdList.size();

            List<Long> dbBoardIdList = recentBoardRepository.findRecentBoardId(userId,
                recentBoardIdList, limit);
            recentBoardIdList.addAll(dbBoardIdList);
        }

        if (recentBoardIdList.isEmpty()) {
            return new ListResponseDto<>(0, List.of());
        }

        List<Board> boardList = boardRepository.findBoardByBoardIdList(recentBoardIdList);

        Map<Long, Board> boardMap = boardList.stream()
            .collect(Collectors.toMap(Board::getId, Function.identity()));

        List<RecentBoardResponseDto> recentBoardResponseDtoList = recentBoardIdList.stream()
            .map(boardMap::get)
            .filter(Objects::nonNull)
            .map(RecentBoardResponseDto::from)
            .collect(Collectors.toList());

        // Sync view counts for recent boards
        List<Long> boardIds = recentBoardResponseDtoList.stream()
            .map(RecentBoardResponseDto::boardId)
            .toList();

        Map<Long, Long> viewCounts = redisViewCountService.getViewCounts(boardIds);

        for (int i = 0; i < recentBoardResponseDtoList.size(); i++) {
             RecentBoardResponseDto dto = recentBoardResponseDtoList.get(i);
             if (viewCounts.containsKey(dto.boardId())) {
                 recentBoardResponseDtoList.set(i, new RecentBoardResponseDto(
                     dto.boardId(),
                     dto.category(),
                     dto.writer(),
                     dto.title(),
                     dto.thumbnailUrl(),
                     dto.viewCount() + viewCounts.get(dto.boardId()), // Add delta
                     dto.createdAt(),
                     dto.mediaStatus(),
                     dto.totalMediaCount(),
                     dto.completedMediaCount()
                 ));
             }
        }

        return new ListResponseDto<>(recentBoardResponseDtoList.size(), recentBoardResponseDtoList);
    }

    @Transactional
    @Override
    public CursorPageResponseDto<BoardListResponseDto> getBoardList(
        BoardListRequestDto boardListRequestDto) {

        List<BoardListResponseDto> boards = new ArrayList<>(boardRepository.findAllByCursor(boardListRequestDto));
        syncMediaStatusInList(boards);
        syncViewCounts(boards);

        return getBoardListResponseDtoCursorPageResponseDto(boardListRequestDto, boards);
    }

    @Transactional
    @Override
    public CursorPageResponseDto<BoardListResponseDto> getBoardListByUserId(
        BoardListRequestDto boardListRequestDto, Long userId) {

        List<BoardListResponseDto> boards = new ArrayList<>(boardRepository.findAllByCursorAndUserId(
            boardListRequestDto, userId));
        syncMediaStatusInList(boards);
        syncViewCounts(boards);

        return getBoardListResponseDtoCursorPageResponseDto(boardListRequestDto, boards);
    }

    private void syncMediaStatusInList(List<BoardListResponseDto> boards) {
        List<Long> checkIds = boards.stream()
            .filter(dto -> dto.mediaStatus() != MediaStatus.COMPLETED &&
                           dto.mediaStatus() != MediaStatus.FAILED)
            .map(BoardListResponseDto::boardId)
            .toList();

        if (!checkIds.isEmpty()) {
            List<Board> boardsToCheck = boardRepository.findAllWithMedia(checkIds);
            Map<Long, Board> boardMap = boardsToCheck.stream()
                .collect(Collectors.toMap(Board::getId, Function.identity()));

            for (int i = 0; i < boards.size(); i++) {
                BoardListResponseDto dto = boards.get(i);
                if (boardMap.containsKey(dto.boardId())) {
                    Board board = boardMap.get(dto.boardId());
                    
                    // Reconcile
                    long actualCompletedCount = board.getItemMedia().stream()
                        .filter(m -> m.getMedia().getStatus() == MediaStatus.COMPLETED)
                        .count();
                    long actualFailedCount = board.getItemMedia().stream()
                        .filter(m -> m.getMedia().getStatus() == MediaStatus.FAILED)
                        .count();

                    boolean updated = false;
                    if (actualCompletedCount > 0 || actualFailedCount > 0) {
                         if (actualCompletedCount != board.getCompletedMediaCount() || actualFailedCount > 0) {
                             board.reconcileMediaStatus((int) actualCompletedCount, (int) actualFailedCount);
                             boardRepository.save(board);
                             updated = true;
                         }
                    }

                    if (updated) {
                         boards.set(i, new BoardListResponseDto(
                             dto.boardId(),
                             dto.title(),
                             dto.thumbnailUrl(),
                             dto.viewCount(),
                             dto.commentCount(),
                             dto.category(),
                             dto.writer(),
                             dto.createdAt(),
                             board.getMediaStatus(),
                             board.getTotalMediaCount(),
                             board.getCompletedMediaCount(),
                             dto.popularityScore()
                         ));
                    }
                }
            }
        }
    }

    private CursorPageResponseDto<BoardListResponseDto> getBoardListResponseDtoCursorPageResponseDto(
        BoardListRequestDto boardListRequestDto, List<BoardListResponseDto> boards) {
        boolean hasNext = boards.size() > boardListRequestDto.size();
        List<BoardListResponseDto> contents =
            hasNext ? boards.subList(0, boardListRequestDto.size()) : boards;

        if (contents.isEmpty()) {
            return new CursorPageResponseDto<>(
                new CursorInfo(false, null, null),
                new SortInfo(boardListRequestDto.by().name(), "SERVER_DEFAULT"),
                List.of()
            );
        }

        BoardListResponseDto lastItem = contents.get(contents.size() - 1);

        BoardSortType sortType = boardListRequestDto.by();

        return new CursorPageResponseDto<>(
            new CursorInfo(
                hasNext,
                lastItem.boardId(),
                sortType.getValueExtractor().apply(lastItem)
            ),
            new SortInfo(sortType.name(), "SERVER_DEFAULT"),
            contents
        );
    }

    private void syncViewCounts(List<BoardListResponseDto> boards) {
        if (boards == null || boards.isEmpty()) {
            return;
        }

        List<Long> boardIds = boards.stream()
            .map(BoardListResponseDto::boardId)
            .toList();

        Map<Long, Long> viewCounts = redisViewCountService.getViewCounts(boardIds);

        for (int i = 0; i < boards.size(); i++) {
            BoardListResponseDto dto = boards.get(i);
            if (viewCounts.containsKey(dto.boardId())) {
                boards.set(i, new BoardListResponseDto(
                    dto.boardId(),
                    dto.title(),
                    dto.thumbnailUrl(),
                    dto.viewCount() + viewCounts.get(dto.boardId()), // Add delta
                    dto.commentCount(),
                    dto.category(),
                    dto.writer(),
                    dto.createdAt(),
                    dto.mediaStatus(),
                    dto.totalMediaCount(),
                    dto.completedMediaCount(),
                    dto.popularityScore()
                ));
            }
        }
    }

    private void validateWriter(Board board, Long userId) {
        if (!board.getUser().getId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN, "해당 게시글에 대한 권한이 없습니다.");
        }
    }
}
