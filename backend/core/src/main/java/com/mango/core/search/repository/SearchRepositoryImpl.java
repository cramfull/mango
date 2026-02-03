package com.mango.core.search.repository;

import static com.mango.core.board.entity.QBoard.board;
import static com.mango.core.category.entity.QCategory.category;
import static com.mango.core.comment.entity.QComment.comment;
import static com.mango.core.media.entity.QItemMedia.itemMedia;
import static com.mango.core.media.entity.QMedia.media;
import static com.mango.core.search.entity.QSearchAuction.searchAuction;
import static com.mango.core.search.entity.QSearchAuctionLike.searchAuctionLike;
import static com.mango.core.search.entity.QSearchProductMedia.searchProductMedia;
import static com.mango.core.user.entity.QUser.user;

import com.mango.core.board.entity.BoardType;
import com.mango.core.category.dto.response.CategoryResponseDto;
import com.mango.core.search.dto.request.SearchRequestDto;
import com.mango.core.search.dto.response.SearchDetailResponseDto;
import com.mango.core.search.entity.AuctionStatus;
import com.mango.core.user.dto.response.BoardWriterResponseDto;
import com.querydsl.core.types.Projections;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.core.types.dsl.Expressions;
import com.querydsl.jpa.JPAExpressions;
import com.querydsl.jpa.impl.JPAQueryFactory;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class SearchRepositoryImpl implements SearchRepository {

    private final JPAQueryFactory queryFactory;

    @Override
    public List<SearchDetailResponseDto> searchAuctions(Long userId, SearchRequestDto requestDto) {
        return queryFactory
            .select(Projections.constructor(SearchDetailResponseDto.class,
                searchAuction.id, // AuctionSimpleResponseDto's id
                Expressions.nullExpression(Long.class), // boardId
                searchAuction.title,
                Expressions.as(
                    JPAExpressions.select(media.thumbnailPath.coalesce(media.path))
                        .from(searchProductMedia)
                        .join(searchProductMedia.media, media)
                        .where(searchProductMedia.id.eq(
                            JPAExpressions.select(searchProductMedia.id.min())
                                .from(searchProductMedia)
                                .where(searchProductMedia.auction.eq(searchAuction))
                        )), "thumbnailUrl"),
                searchAuction.viewCount,
                Projections.constructor(CategoryResponseDto.class,
                    category.id,
                    category.name),
                searchAuction.createdAt,
                searchAuction.mediaStatus,
                searchAuction.totalMediaCount,
                searchAuction.completedMediaCount,

                Expressions.nullExpression(Long.class), // commentCount
                Projections.constructor(BoardWriterResponseDto.class,
                    user.id,
                    user.nickname,
                    user.profileImage), // writer

                searchAuction.startPrice,
                searchAuction.minPrice,
                searchAuction.openAt,
                searchAuction.startAt,
                searchAuction.endAt,
                searchAuction.status, // auctionStatus
                searchAuction.status.stringValue(), // status
                userId != null ? searchAuction.userId.eq(userId) : Expressions.constant(false), // isOwner
                userId != null ? JPAExpressions.selectOne()
                    .from(searchAuctionLike)
                    .where(searchAuctionLike.auctionId.eq(searchAuction.id)
                        .and(searchAuctionLike.userId.eq(userId)))
                    .exists() : Expressions.constant(false) // isLiked
            ))
            .from(searchAuction)
            .join(category).on(searchAuction.categoryId.eq(category.id))
            .join(user).on(searchAuction.userId.eq(user.id))
            .where(
                containsKeyword(requestDto.keyword()),
                matchesAuctionTab(requestDto.tab()),
                cursorNext(requestDto.cursorId(), requestDto.cursorValue())
            )
            .orderBy(searchAuction.createdAt.desc(), searchAuction.id.desc())
            .limit(requestDto.size() + 1)
            .fetch();
    }

    @Override
    public List<SearchDetailResponseDto> searchBoards(SearchRequestDto requestDto) {
        return queryFactory
            .select(Projections.constructor(SearchDetailResponseDto.class,
                board.id, // Common id
                board.id, // boardId (BoardListResponseDto parity)
                board.title,
                Expressions.as(
                    JPAExpressions.select(media.thumbnailPath.coalesce(media.path))
                        .from(itemMedia)
                        .join(itemMedia.media, media)
                        .where(itemMedia.id.eq(
                            JPAExpressions.select(itemMedia.id.min())
                                .from(itemMedia)
                                .where(itemMedia.board.eq(board))
                        )), "thumbnailUrl"),
                board.viewCount,
                Projections.constructor(CategoryResponseDto.class,
                    category.id,
                    category.name),
                board.createdAt,
                board.mediaStatus,
                board.totalMediaCount,
                board.completedMediaCount,

                JPAExpressions.select(comment.count())
                    .from(comment)
                    .where(comment.board.eq(board)),
                Projections.constructor(BoardWriterResponseDto.class,
                    user.id,
                    user.nickname,
                    user.profileImage),

                Expressions.nullExpression(Long.class), // startPrice
                Expressions.nullExpression(Long.class), // minPrice
                Expressions.nullExpression(LocalDateTime.class), // openAt
                Expressions.nullExpression(LocalDateTime.class), // startAt
                Expressions.nullExpression(LocalDateTime.class), // endAt
                Expressions.nullExpression(AuctionStatus.class), // auctionStatus
                board.type.stringValue(), // status (BUY/BYE)
                Expressions.nullExpression(Boolean.class), // isOwner
                Expressions.nullExpression(Boolean.class) // isLiked
            ))
            .from(board)
            .join(board.category, category)
            .join(board.user, user)
            .where(
                containsBoardKeyword(requestDto.keyword()),
                matchesBoardTab(requestDto.tab()),
                cursorBoardNext(requestDto.cursorId(), requestDto.cursorValue())
            )
            .orderBy(board.createdAt.desc(), board.id.desc())
            .limit(requestDto.size() + 1)
            .fetch();
    }

    // --- Auction Predicates ---
    private BooleanExpression containsKeyword(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return null;
        }
        return searchAuction.title.contains(keyword)
            .or(searchAuction.description.contains(keyword));
    }

    private BooleanExpression matchesAuctionTab(String tab) {
        if ("auction-on".equals(tab)) {
            return searchAuction.status.in(AuctionStatus.READY, AuctionStatus.OPENED,
                AuctionStatus.PROGRESS);
        } else if ("auction-off".equals(tab)) {
            return searchAuction.status.in(AuctionStatus.SOLD, AuctionStatus.EXPIRED);
        }
        return null;
    }

    private BooleanExpression cursorNext(Long cursorId, Object cursorValue) {
        if (cursorId == null || cursorValue == null) {
            return null;
        }

        String dateStr = cursorValue.toString();

        try {
            LocalDateTime cursorDate = LocalDateTime.parse(dateStr);

            return searchAuction.createdAt.lt(cursorDate)
                .or(searchAuction.createdAt.eq(cursorDate).and(searchAuction.id.lt(cursorId)));
        } catch (Exception e) {
            return null;
        }
    }

    // --- Board Predicates ---
    private BooleanExpression containsBoardKeyword(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return null;
        }
        return board.title.contains(keyword)
            .or(board.content.contains(keyword));
    }

    private BooleanExpression matchesBoardTab(String tab) {
        if ("board-buy".equals(tab)) {
            return board.type.eq(BoardType.BUY);
        } else if ("board-bye".equals(tab)) {
            return board.type.eq(BoardType.BYE);
        }
        return null;
    }

    private BooleanExpression cursorBoardNext(Long cursorId, Object cursorValue) {
        if (cursorId == null || cursorValue == null) {
            return null;
        }
        try {
            LocalDateTime cursorDate = LocalDateTime.parse(cursorValue.toString());
            return board.createdAt.lt(cursorDate)
                .or(board.createdAt.eq(cursorDate).and(board.id.lt(cursorId)));
        } catch (Exception e) {
            return null;
        }
    }
}
