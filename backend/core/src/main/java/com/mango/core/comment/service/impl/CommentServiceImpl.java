package com.mango.core.comment.service.impl;

import com.mango.core.board.entity.Board;
import com.mango.core.board.repository.BoardRepository;
import com.mango.core.comment.dto.request.CreateCommentRequestDto;
import com.mango.core.comment.dto.request.UpdateCommentRequestDto;
import com.mango.core.comment.dto.response.CommentLikeResponseDto;
import com.mango.core.comment.dto.response.CreateCommentResponseDto;
import com.mango.core.comment.dto.response.UpdateCommentResponseDto;
import com.mango.core.comment.entity.Comment;
import com.mango.core.comment.entity.CommentLike;
import com.mango.core.comment.repository.CommentLikeRepository;
import com.mango.core.comment.repository.CommentRepository;
import com.mango.core.comment.service.CommentService;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import com.mango.core.user.entity.User;
import com.mango.core.user.repository.UserRepository;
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

    @Transactional
    @Override
    public CreateCommentResponseDto saveComment(CreateCommentRequestDto createCommentRequestDto,
        Long userId) {

        Board board = boardRepository.findById(createCommentRequestDto.boardId())
            .orElseThrow(() -> new CustomException(
                ErrorCode.POST_NOT_FOUND, "게시글이 존재하지 않습니다."));

        User user = userRepository.getReferenceById(userId);

        Comment parentComment = null;

        if (createCommentRequestDto.parentId() != null) {
            parentComment = commentRepository.findById(createCommentRequestDto.parentId())
                .orElseThrow(() -> new CustomException(ErrorCode.COMMENT_NOT_FOUND,
                    "댓글이 존재하지 않습니다."));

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

        return new CreateCommentResponseDto(comment.getId());
    }

    @Transactional
    @Override
    public UpdateCommentResponseDto updateComment(Long commentId,
        UpdateCommentRequestDto updateCommentRequestDto, Long userId) {

        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new CustomException(ErrorCode.COMMENT_NOT_FOUND, "댓글을 찾을 수 없습니다."));

        if (!Objects.equals(comment.getUser().getId(), userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN, "댓글 작성자가 아닙니다.");
        }
        comment.updateContent(updateCommentRequestDto.content());

        return new UpdateCommentResponseDto(comment.getId());
    }

    @Transactional
    @Override
    public CommentLikeResponseDto likeComment(Long commentId, Long userId) {
        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new CustomException(ErrorCode.COMMENT_NOT_FOUND, "댓글을 찾을 수 없습니다."));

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

        return new CommentLikeResponseDto(countCommentLike);
    }

    @Transactional
    @Override
    public CommentLikeResponseDto deleteLikeComment(Long commentId, Long userId) {
        if (!commentRepository.existsById(commentId)) {
            throw new CustomException(ErrorCode.COMMENT_NOT_FOUND, "댓글을 찾을 수 없습니다.");
        }

        CommentLike commentLike = commentLikeRepository.findByCommentIdAnduserId(commentId, userId)
            .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND, "좋아요 한 기록을 찾을 수 없습니다."));

        commentLikeRepository.delete(commentLike);

        Long countCommentLike = commentLikeRepository.countByCommentId(commentId);

        return new CommentLikeResponseDto(countCommentLike);
    }

    @Transactional
    @Override
    public void deleteComment(Long commentId, Long userId) {
        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new CustomException(ErrorCode.COMMENT_NOT_FOUND, "댓글을 찾을 수 없습니다."));

        if (!Objects.equals(comment.getUser().getId(), userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN, "댓글 작성자가 아닙니다.");
        }

        commentRepository.delete(comment);
    }
}
