package com.mango.core.comment.service.impl;

import com.mango.core.board.entity.Board;
import com.mango.core.board.repository.BoardRepository;
import com.mango.core.comment.constant.CommentSortType;
import com.mango.core.comment.dto.request.BoardCommentRequestDto;
import com.mango.core.comment.dto.request.CommentReplyRequestDto;
import com.mango.core.comment.dto.request.CreateCommentRequestDto;
import com.mango.core.comment.dto.request.UpdateCommentRequestDto;
import com.mango.core.comment.dto.response.BoardCommentResponseDto;
import com.mango.core.comment.dto.response.CommentCountResponseDto;
import com.mango.core.comment.dto.response.CommentLikeResponseDto;
import com.mango.core.comment.dto.response.CommentReplyResponseDto;
import com.mango.core.comment.dto.response.CreateCommentResponseDto;
import com.mango.core.comment.dto.response.UpdateCommentResponseDto;
import com.mango.core.comment.entity.Comment;
import com.mango.core.comment.entity.CommentLike;
import com.mango.core.comment.repository.CommentLikeRepository;
import com.mango.core.comment.repository.CommentRepository;
import com.mango.core.comment.service.CommentRateLimitService;
import com.mango.core.comment.service.CommentService;
import com.mango.core.common.dto.CursorInfo;
import com.mango.core.common.dto.CursorPageResponseDto;
import com.mango.core.common.dto.SortInfo;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import com.mango.core.notification.aop.aspect.Notify;
import com.mango.core.notification.entity.NotificationCode;
import com.mango.core.user.entity.User;
import com.mango.core.user.repository.UserRepository;
import java.util.List;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class CommentServiceImpl implements CommentService {

    private final CommentRepository commentRepository;
    private final BoardRepository boardRepository;
    private final UserRepository userRepository;
    private final CommentLikeRepository commentLikeRepository;
    private final CommentRateLimitService commentRateLimitService;

    @Notify(type = NotificationCode.COMMENT_NEW)
    @Transactional
    @Override
    public CreateCommentResponseDto saveComment(CreateCommentRequestDto createCommentRequestDto,
        Long userId) {

        // 도배 방지 (Rate Limit: 1분 10회)
        commentRateLimitService.checkRateLimit(userId);


        Board board = boardRepository.findById(createCommentRequestDto.boardId())
            .orElseThrow(() -> new CustomException(
                ErrorCode.BOARD_NOT_FOUND));

        User user = userRepository.getReferenceById(userId);

        Comment parentComment = null;

        if (createCommentRequestDto.parentId() != null) {
            parentComment = commentRepository.findById(createCommentRequestDto.parentId())
                .orElseThrow(() -> new CustomException(ErrorCode.COMMENT_NOT_FOUND));

            if (parentComment.getParent() != null) {
                throw new CustomException(ErrorCode.BAD_REQUEST, "대댓글에는 답글을 작성할 수 없습니다.");
            }

            if (!parentComment.getBoard().getId().equals(board.getId())) {
                throw new CustomException(ErrorCode.BAD_REQUEST, "게시글 정보가 일치하지 않습니다.");
            }
        }

        Comment comment = Comment.builder()
            .board(board)
            .parent(parentComment)
            .content(createCommentRequestDto.content())
            .user(user)
            .build();

        comment = commentRepository.save(comment);

        board.addComment();

        return new CreateCommentResponseDto(comment.getId());
    }

    @Transactional
    @Override
    public UpdateCommentResponseDto updateComment(Long commentId,
        UpdateCommentRequestDto updateCommentRequestDto, Long userId) {

        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new CustomException(ErrorCode.COMMENT_NOT_FOUND));

        if (!Objects.equals(comment.getUser().getId(), userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN, "댓글 작성자가 아닙니다.");
        }
        comment.updateContent(updateCommentRequestDto.content());

        return new UpdateCommentResponseDto(comment.getId());
    }

    @Notify(type = NotificationCode.COMMENT_LIKE)
    @Transactional
    @Override
    public CommentLikeResponseDto likeComment(Long commentId, Long userId) {
        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new CustomException(ErrorCode.COMMENT_NOT_FOUND));

        if (commentLikeRepository.existsByCommentIdAndUserId(commentId, userId)) {
            throw new CustomException(ErrorCode.ALREADY_LIKED, "이미 좋아요 한 댓글입니다.");
        }

        User user = userRepository.getReferenceById(userId);

        CommentLike commentLike = CommentLike.builder()
            .comment(comment)
            .user(user)
            .build();

        commentLikeRepository.save(commentLike);
        Long countCommentLike = commentLikeRepository.countByCommentId(comment.getId());

        comment.updateLikesTotalCount(countCommentLike);

        return new CommentLikeResponseDto(countCommentLike);
    }

    @Transactional
    @Override
    public CommentLikeResponseDto deleteLikeComment(Long commentId, Long userId) {
        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new CustomException(ErrorCode.COMMENT_NOT_FOUND));

        CommentLike commentLike = commentLikeRepository.findByCommentIdAndUserId(commentId, userId)
            .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND, "좋아요 한 기록을 찾을 수 없습니다."));

        commentLikeRepository.delete(commentLike);

        Long countCommentLike = commentLikeRepository.countByCommentId(commentId);

        comment.updateLikesTotalCount(countCommentLike);

        return new CommentLikeResponseDto(countCommentLike);
    }

    @Override
    public CursorPageResponseDto<BoardCommentResponseDto> getComments(Long boardId,
        BoardCommentRequestDto boardCommentRequestDto, Long userId) {

        if (!boardRepository.existsById(boardId)) {
            throw new CustomException(ErrorCode.BOARD_NOT_FOUND);
        }
        List<BoardCommentResponseDto> contents = commentRepository.findAllByBoardIdWithCursor(
            boardId, boardCommentRequestDto, userId);

        boolean hasNext = contents.size() > boardCommentRequestDto.size();
        if (hasNext) {
            contents.remove(boardCommentRequestDto.size().intValue());
        }

        Long nextCursorId = null;
        Long nextCursorValue = null;

        if (hasNext && !contents.isEmpty()) {
            BoardCommentResponseDto lastItem = contents.get(contents.size() - 1);
            nextCursorId = lastItem.commentId();

            if (boardCommentRequestDto.by() == CommentSortType.LIKE) {
                nextCursorValue = lastItem.likeCount();
            }
        }

        return CursorPageResponseDto.of(
            CursorInfo.of(hasNext, nextCursorId, nextCursorValue),
            new SortInfo(boardCommentRequestDto.by().name(), "SERVER_DEFAULT"),
            contents
        );
    }

    @Override
    public CursorPageResponseDto<CommentReplyResponseDto> getReplies(Long parentId,
        CommentReplyRequestDto commentReplyRequestDto, Long userId) {

        if (!commentRepository.existsById(parentId)) {
            throw new CustomException(ErrorCode.COMMENT_NOT_FOUND);
        }
        List<CommentReplyResponseDto> contents = commentRepository.findAllByParentIdWithCursor(
            parentId, commentReplyRequestDto, userId);
        boolean hasNext = contents.size() > commentReplyRequestDto.size();
        if (hasNext) {
            contents.remove(commentReplyRequestDto.size().intValue());
        }

        Long nextCursorId = (hasNext && !contents.isEmpty())
            ? contents.get(contents.size() - 1).commentId()
            : null;

        return CursorPageResponseDto.of(
            CursorInfo.of(hasNext, nextCursorId, null),
            new SortInfo("OLDEST", "ASC"),
            contents
        );
    }

    @Override
    public CommentCountResponseDto countComment(Long boardId) {

        Board board = boardRepository.findById(boardId)
            .orElseThrow(() -> new CustomException(ErrorCode.BOARD_NOT_FOUND));

        Long count = board.getCommentCount();

        return new CommentCountResponseDto(count);
    }

    @Transactional
    @Override
    public void deleteComment(Long commentId, Long userId) {
        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new CustomException(ErrorCode.COMMENT_NOT_FOUND));

        Board board = comment.getBoard();
        if (!Objects.equals(comment.getUser().getId(), userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN, "댓글 작성자가 아닙니다.");
        }

        long replyCount = comment.getChildren().size();
        commentRepository.delete(comment);
        board.removeComment(1 + replyCount);
    }
}
