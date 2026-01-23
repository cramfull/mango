package com.mango.core.board.repository.query.impl;

import static com.mango.core.board.entity.QBoard.board;
import static com.mango.core.category.entity.QCategory.category;
import static com.mango.core.comment.entity.QComment.comment;
import static com.mango.core.image.entity.QItemImage.itemImage;
import static com.mango.core.user.entity.QUser.user;

import com.mango.core.board.constant.BoardSortType;
import com.mango.core.board.dto.request.BoardListRequestDto;
import com.mango.core.board.dto.response.BoardListResponseDto;
import com.mango.core.board.entity.Board;
import com.mango.core.board.repository.query.BoardQueryRepository;
import com.mango.core.category.dto.response.CategoryResponseDto;
import com.mango.core.user.dto.response.BoardWriterResponseDto;
import com.querydsl.core.types.ExpressionUtils;
import com.querydsl.core.types.Projections;
import com.querydsl.jpa.JPAExpressions;
import com.querydsl.jpa.impl.JPAQueryFactory;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
public class BoardQueryRepositoryImpl implements BoardQueryRepository {

    private final JPAQueryFactory queryFactory;

    @Override
    public Optional<Board> findDetailById(Long boardId) {
        return Optional.ofNullable(
            queryFactory
                .selectFrom(board)
                .join(board.category, category).fetchJoin()
                .join(board.user, user).fetchJoin()
                .where(board.id.eq(boardId))
                .fetchOne()
        );
    }

    @Override
    public List<Board> findBoardByBoardIdList(List<Long> boardIdList) {
        if (boardIdList == null || boardIdList.isEmpty()) {
            return List.of();
        }
        return queryFactory
            .selectFrom(board)
            .join(board.category, category).fetchJoin()
            .join(board.user, user).fetchJoin()
            .where(board.id.in(boardIdList))
            .fetch();
    }

    @Override
    public List<BoardListResponseDto> findAllByCursorAndUserId(
        BoardListRequestDto boardListRequestDto, Long userId) {
        BoardSortType sortType = boardListRequestDto.by();

        return queryFactory
            .select(Projections.constructor(BoardListResponseDto.class,
                board.id,
                board.title,
                ExpressionUtils.as(
                    JPAExpressions.select(itemImage.path)
                        .from(itemImage)
                        .where(itemImage.board.eq(board))
                        .limit(1), "thumbnailUrl"),
                board.viewCount,
                ExpressionUtils.as(
                    JPAExpressions.select(comment.count())
                        .from(comment)
                        .where(comment.board.eq(board)), "commentCount"),
                Projections.constructor(CategoryResponseDto.class,
                    category.id,
                    category.name),
                Projections.constructor(BoardWriterResponseDto.class,
                    user.id,
                    user.nickname,
                    user.profileImage),
                board.createdAt
            ))
            .from(board)
            .join(board.category, category)
            .join(board.user, user)
            .where(
                board.user.id.eq(userId),
                board.type.eq(boardListRequestDto.type()),
                sortType.getCursorFilter().apply(boardListRequestDto)
            )
            .orderBy(sortType.getOrderSpecifier().get())
            .limit(boardListRequestDto.size() + 1)
            .fetch();
    }

    @Override
    public List<BoardListResponseDto> findAllByCursor(BoardListRequestDto boardListRequestDto) {
        BoardSortType sortType = boardListRequestDto.by();

        return queryFactory
            .select(Projections.constructor(BoardListResponseDto.class,
                board.id,
                board.title,
                ExpressionUtils.as(
                    JPAExpressions.select(itemImage.path)
                        .from(itemImage)
                        .where(itemImage.board.eq(board))
                        .limit(1), "thumbnailUrl"),
                board.viewCount,
                ExpressionUtils.as(
                    JPAExpressions.select(comment.count())
                        .from(comment)
                        .where(comment.board.eq(board)), "commentCount"),
                Projections.constructor(CategoryResponseDto.class,
                    category.id,
                    category.name),
                Projections.constructor(BoardWriterResponseDto.class,
                    user.id,
                    user.nickname,
                    user.profileImage),
                board.createdAt
            ))
            .from(board)
            .join(board.category, category)
            .join(board.user, user)
            .where(
                board.type.eq(boardListRequestDto.type()),
                sortType.getCursorFilter().apply(boardListRequestDto)
            )
            .orderBy(sortType.getOrderSpecifier().get())
            .limit(boardListRequestDto.size() + 1)
            .fetch();
    }
}
