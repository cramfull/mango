package com.mango.core.comment.repository.query.impl;

import static com.mango.core.comment.entity.QComment.comment;

import com.mango.core.comment.constant.CommentSortType;
import com.mango.core.comment.dto.request.BoardCommentRequestDto;
import com.mango.core.comment.dto.request.CommentReplyRequestDto;
import com.mango.core.comment.dto.response.BoardCommentResponseDto;
import com.mango.core.comment.dto.response.CommentReplyResponseDto;
import com.mango.core.comment.entity.QComment;
import com.mango.core.comment.entity.QCommentLike;
import com.mango.core.comment.repository.query.CommentQueryRepository;
import com.querydsl.core.types.Order;
import com.querydsl.core.types.OrderSpecifier;
import com.querydsl.core.types.Projections;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.jpa.JPAExpressions;
import com.querydsl.jpa.impl.JPAQueryFactory;
import java.util.List;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
public class CommentQueryRepositoryImpl implements CommentQueryRepository {

    private final JPAQueryFactory queryFactory;

    @Override
    public List<BoardCommentResponseDto> findAllByBoardIdWithCursor(Long boardId,
        BoardCommentRequestDto boardCommentRequestDto, Long userId) {

        CommentSortType sortType = boardCommentRequestDto.by();
        QComment subComment = new QComment("subComment");
        QCommentLike commentLike = QCommentLike.commentLike;

        return queryFactory
            .select(Projections.constructor(BoardCommentResponseDto.class,
                comment.id,
                comment.content,
                comment.likesTotalCount,
                JPAExpressions.select(subComment.count()).from(subComment)
                    .where(subComment.parent.id.eq(comment.id)),
                JPAExpressions.selectOne()
                    .from(commentLike)
                    .where(commentLike.comment.id.eq(comment.id)
                        .and(commentLike.user.id.eq(userId)))
                    .exists(),
                comment.user.id,
                comment.user.nickname,
                comment.user.profileImage,
                comment.createdAt
            ))
            .from(comment)
            .where(
                comment.board.id.eq(boardId),
                comment.parent.isNull(),
                boardCommentRequestDto.cursorId() == null ? null
                    : sortType.getCursorFilter().apply(boardCommentRequestDto)
            )
            .orderBy(sortType.getOrderSpecifier().get())
            .limit(boardCommentRequestDto.size() + 1)
            .fetch();
    }

    @Override
    public List<CommentReplyResponseDto> findAllByParentIdWithCursor(Long parentId,
        CommentReplyRequestDto commentReplyRequestDto, Long userId) {
        QCommentLike commentLike = QCommentLike.commentLike;

        return queryFactory
            .select(Projections.constructor(CommentReplyResponseDto.class,
                comment.id,
                comment.content,
                comment.likesTotalCount,
                JPAExpressions.selectOne()
                    .from(commentLike)
                    .where(commentLike.comment.id.eq(comment.id)
                        .and(commentLike.user.id.eq(userId)))
                    .exists(),
                comment.user.id,
                comment.user.nickname,
                comment.user.profileImage,
                comment.createdAt
            ))
            .from(comment)
            .where(
                comment.parent.id.eq(parentId),
                commentReplyRequestDto.cursorId() == null ? null
                    : comment.id.gt(commentReplyRequestDto.cursorId())
            )
            .orderBy(comment.id.asc())
            .limit(commentReplyRequestDto.size() + 1)
            .fetch();
    }
}
