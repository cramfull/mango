package com.mango.core.board.repository.query.impl;

import static com.mango.core.board.entity.QBoard.board;
import static com.mango.core.board.entity.QUserVote.userVote;
import static com.mango.core.board.entity.QVote.vote;
import static com.mango.core.category.entity.QCategory.category;
import static com.mango.core.comment.entity.QComment.comment;
import static com.mango.core.media.entity.QItemMedia.itemMedia;
import static com.mango.core.media.entity.QMedia.media;
import static com.mango.core.user.entity.QUser.user;
import static com.querydsl.core.group.GroupBy.groupBy;

import com.mango.core.board.constant.BoardSortType;
import com.mango.core.board.dto.request.BoardListRequestDto;
import com.mango.core.board.dto.response.BoardListResponseDto;
import com.mango.core.board.dto.response.VoteDetailResponseDto;
import com.mango.core.board.entity.Board;
import com.mango.core.board.entity.QUserVote;
import com.mango.core.board.repository.query.BoardQueryRepository;
import com.mango.core.category.dto.response.CategoryResponseDto;
import com.mango.core.media.dto.response.BoardMediaResponseDto;
import com.mango.core.media.entity.QItemMedia;
import com.mango.core.shorts.dto.response.BoardShortsResponseDto;
import com.mango.core.user.dto.response.BoardWriterResponseDto;
import com.querydsl.core.group.GroupBy;
import com.querydsl.core.types.ExpressionUtils;
import com.querydsl.core.types.Projections;
import com.querydsl.core.types.dsl.Expressions;
import com.querydsl.core.types.dsl.NumberExpression;
import com.querydsl.jpa.JPAExpressions;
import com.querydsl.jpa.impl.JPAQueryFactory;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;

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
                .leftJoin(board.itemMedia, itemMedia).fetchJoin()
                .leftJoin(itemMedia.media).fetchJoin()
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
        QItemMedia subItemMedia = new QItemMedia("subItemMedia");

        return queryFactory
            .select(Projections.constructor(BoardListResponseDto.class,
                board.id,
                board.title,
                ExpressionUtils.as(
                    JPAExpressions.select(media.thumbnailPath)
                        .from(itemMedia)
                        .join(itemMedia.media, media)
                        .where(itemMedia.id.eq(
                            JPAExpressions.select(subItemMedia.id.min())
                                .from(subItemMedia)
                                .where(subItemMedia.board.eq(board))
                        )), "thumbnailUrl"),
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
                board.createdAt,
                board.mediaStatus,
                board.totalMediaCount,
                board.completedMediaCount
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
    @Transactional(readOnly = true)
    public Map<Long, BoardShortsResponseDto> findAllShortsBulk(List<Long> boardIds,
        Long userId) {
        if (boardIds == null || boardIds.isEmpty()) {
            return Collections.emptyMap();
        }

        // 서브쿼리용 별칭 (투표 집계용)
        QUserVote uv = new QUserVote("uv");

        // 1. 단순 리스트 조회 (transform 제거)
        List<BoardShortsResponseDto> results = queryFactory
            .select(Projections.constructor(BoardShortsResponseDto.class,
                board.id,
                board.title,
                Projections.constructor(BoardMediaResponseDto.class,
                    media.id, media.path, media.thumbnailPath, media.type.stringValue()
                ),
                board.type, // 혹은 board.type (엔티티 필드명 확인)
                board.content,
                board.viewCount,
                Projections.constructor(CategoryResponseDto.class, category.id, category.name),
                Projections.constructor(BoardWriterResponseDto.class, user.id, user.nickname, user.profileImage),

                // DTO 생성자에서 Object로 받아 처리하도록 아까 수정한 그 방식
                Projections.constructor(VoteDetailResponseDto.class,
                    vote.id,
                    JPAExpressions.select(uv.count()).from(uv).where(uv.vote.id.eq(vote.id)), // total
                    JPAExpressions.select(uv.count()).from(uv).where(uv.vote.id.eq(vote.id).and(uv.choice.isTrue())), // agree
                    userVote.id.isNotNull()
                ),

                board.createdAt
            ))
            .from(board)
            .leftJoin(board.category, category)
            .leftJoin(board.user, user)
            .leftJoin(board.itemMedia, itemMedia).on(itemMedia.sequence.eq(1))
            .leftJoin(itemMedia.media, media)
            .leftJoin(vote).on(vote.board.id.eq(board.id))
            .leftJoin(userVote).on(userVote.vote.id.eq(vote.id).and(userVote.user.id.eq(userId)))
            .where(board.id.in(boardIds))
            .fetch();

        // 2. 자바 스트림으로 Map 변환 (transform 역할을 자바가 수행)
        return results.stream()
            .collect(Collectors.toMap(
                BoardShortsResponseDto::boardId,
                dto -> dto,
                (existing, replacement) -> existing // 중복 ID 발생 시 처리 정책
            ));
    }


    @Override
    public List<BoardListResponseDto> findAllByCursor(BoardListRequestDto boardListRequestDto) {
        BoardSortType sortType = boardListRequestDto.by();
        QItemMedia subItemMedia = new QItemMedia("subItemMedia");

        return queryFactory
            .select(Projections.constructor(BoardListResponseDto.class,
                board.id,
                board.title,
                ExpressionUtils.as(
                    JPAExpressions.select(media.thumbnailPath)
                        .from(itemMedia)
                        .join(itemMedia.media, media)
                        .where(itemMedia.id.eq(
                            JPAExpressions.select(subItemMedia.id.min())
                                .from(subItemMedia)
                                .where(subItemMedia.board.eq(board))
                        )), "thumbnailUrl"),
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
                board.createdAt,
                board.mediaStatus,
                board.totalMediaCount,
                board.completedMediaCount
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
