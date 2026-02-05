package com.mango.auction.bid.repository.query.impl;

import static com.mango.auction.auction.entity.QAuction.auction;
import static com.mango.auction.auction.entity.QAuctionLike.auctionLike;
import static com.mango.auction.auction.entity.QAuctionReminder.auctionReminder;
import static com.mango.auction.bid.entity.QBid.bid;
import static com.mango.auction.category.entity.QCategory.category;

import com.mango.auction.auction.constant.AuctionSortType;
import com.mango.auction.auction.dto.request.AuctionRequestDto;
import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.bid.dto.response.BidSimpleResponseDto;
import com.mango.auction.bid.entity.Bid;
import com.mango.auction.bid.repository.query.BidQueryRepository;
import com.mango.auction.category.dto.response.CategoryResponseDto;
import com.mango.auction.common.dto.CursorRequestDto;
import com.mango.auction.media.entity.QMedia;
import com.mango.auction.media.entity.QProductMedia;
import com.querydsl.core.types.Expression;
import com.querydsl.core.types.ExpressionUtils;
import com.querydsl.core.types.Projections;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.core.types.dsl.Expressions;
import com.querydsl.jpa.JPAExpressions;
import com.querydsl.jpa.impl.JPAQueryFactory;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class BidQueryRepositoryImpl implements BidQueryRepository {

    private final JPAQueryFactory jpaQueryFactory;
    @Override
    public List<AuctionSimpleResponseDto> findAllUsersBids(Long userId, AuctionRequestDto auctionRequestDto) {
        AuctionSortType sortType = auctionRequestDto.by();
        QProductMedia subProductMedia = new QProductMedia("subProductMedia");
        QMedia subMedia = new QMedia("subMedia");

        return jpaQueryFactory
            .select(Projections.constructor(
                AuctionSimpleResponseDto.class,
                auction.id,
                auction.title,
                ExpressionUtils.as(
                    JPAExpressions.select(subMedia.thumbnailPath.coalesce(subMedia.path))
                        .from(subProductMedia)
                        .join(subProductMedia.media, subMedia)
                        .where(subProductMedia.auction.eq(auction)
                            .and(subProductMedia.sequence.eq(1))
                        ), "thumbnailUrl"),
                auction.startPrice,
                auction.minPrice,
                auction.viewCount,
                auction.openAt,
                auction.startAt,
                auction.endAt,
                auction.auctionStatus,
                Projections.constructor(
                    CategoryResponseDto.class,
                    category.id,
                    category.name
                ),
                Expressions.asBoolean(false),
                isAuctionLike(userId),        // 좋아요 여부
                isAuctionReminder(userId),
                countAuctionReminders(),
                countAuctionLikes(),
                auction.mediaStatus,
                auction.totalMediaCount,
                auction.completedMediaCount,
                Projections.constructor(
                    BidSimpleResponseDto.class,
                    bid.id,
                    bid.price,
                    bid.escrowStatus,
                    bid.createdAt
                ))
            )
            .from(bid)
            .join(bid.auction, auction)
            .join(auction.category, category)
            .where(
                bid.user.id.eq(userId),
                sortType.getCursorFilter().apply(auctionRequestDto)
            )
            .orderBy(sortType.getOrderSpecifier().get())
            .limit(auctionRequestDto.size() + 1)
            .fetch();
    }

    @Override
    public Optional<Bid> findBidFetch(Long bidId) {
        return Optional.ofNullable(
            jpaQueryFactory
            .selectFrom(bid)
            .join(bid.auction).fetchJoin()
            .where(bid.id.eq(bidId))
            .fetchOne()
        );
    }

    private BooleanExpression ltBidId(Long bidId) {
        if (bidId == null) {
            return null;
        }
        return bid.id.lt(bidId);
    }

    private BooleanExpression isAuctionLike(Long loginUserId) {
        if (loginUserId == null) {
            return Expressions.asBoolean(false);
        }
        return JPAExpressions
            .selectOne()
            .from(auctionLike)
            .where(
                auctionLike.auction.eq(auction),
                auctionLike.user.id.eq(loginUserId)
            )
            .exists();
    }

    private BooleanExpression isAuctionReminder(Long loginUserId) {
        if (loginUserId == null) {
            return Expressions.asBoolean(false);
        }
        return JPAExpressions
            .selectOne()
            .from(auctionReminder)
            .where(
                auctionReminder.auction.eq(auction),
                auctionReminder.user.id.eq(loginUserId)
            )
            .exists();
    }

    private Expression<Long> countAuctionReminders() {
        return ExpressionUtils.as(
            JPAExpressions.select(auctionReminder.user.id.countDistinct())
                .from(auctionReminder)
                .where(auctionReminder.auction.id.eq(auction.id)),
            "reminderCount"
        );
    }

    private Expression<Long> countAuctionLikes() {
        return ExpressionUtils.as(
            JPAExpressions.select(auctionLike.count())
                .from(auctionLike)
                .where(auctionLike.auction.eq(auction)),
            "likeCount"
        );
    }
}
