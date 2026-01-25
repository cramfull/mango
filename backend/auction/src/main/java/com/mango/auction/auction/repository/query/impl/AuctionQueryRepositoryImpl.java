package com.mango.auction.auction.repository.query.impl;

import static com.mango.auction.auction.entity.QAuction.auction;
import static com.mango.auction.auction.entity.QAuctionLike.auctionLike;
import static com.mango.auction.auction.entity.QAuctionReminder.auctionReminder;
import static com.mango.auction.auction.entity.QRecentAuction.recentAuction;
import static com.mango.auction.category.entity.QCategory.category;
import static com.mango.auction.user.entity.QUser.user;

import com.mango.auction.auction.dto.request.AuctionRequestDto;
import com.mango.auction.auction.dto.response.AuctionLikeResponseDto;
import com.mango.auction.auction.dto.response.AuctionReminderResponseDto;
import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.auction.dto.response.RecentAuctionResponseDto;
import com.mango.auction.auction.entity.AuctionStatus;
import com.mango.auction.auction.entity.ReminderStatus;
import com.mango.auction.auction.repository.query.AuctionQueryRepository;
import com.mango.auction.category.dto.response.CategoryResponseDto;
import com.mango.auction.common.dto.CursorRequestDto;
import com.querydsl.core.types.Order;
import com.querydsl.core.types.OrderSpecifier;
import com.querydsl.core.types.Projections;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.core.types.dsl.CaseBuilder;
import com.querydsl.jpa.impl.JPAQueryFactory;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;
import org.springframework.util.StringUtils;

@Repository
@RequiredArgsConstructor
public class AuctionQueryRepositoryImpl implements AuctionQueryRepository {

    private final JPAQueryFactory jpaQueryFactory;

    @Override
    public List<AuctionSimpleResponseDto> findAllWithCursor(Long userId, AuctionRequestDto auctionRequestDto) {
        return jpaQueryFactory
            .select(Projections.constructor(
                AuctionSimpleResponseDto.class,
                auction.id,
                auction.title,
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
                auction.user.id.eq(userId),
                auctionLike.id.isNotNull()
            ))
            .from(auction)
            .join(auction.category, category)
            .leftJoin(auctionLike).on(
                auctionLike.auction.eq(auction)
                .and(auctionLike.user.id.eq(userId)))
            .where(
                inCategories(auctionRequestDto.categoryIds()),
                eqAuctionStatus(auctionRequestDto.status())
            )
            .orderBy(auction.id.desc())
            .limit(auctionRequestDto.size() + 1)
            .fetch();
    }

    @Override
    public List<AuctionLikeResponseDto> findAllLikesWithCursor(Long userId,
        CursorRequestDto cursorRequestDto) {
        return jpaQueryFactory
            .select(
                Projections.constructor(
                    AuctionLikeResponseDto.class,
                    auctionLike.id,
                    auctionLike.createdAt,
                    auctionLike.modifiedAt,
                    Projections.constructor(
                        AuctionSimpleResponseDto.class,
                        auction.id,
                        auction.title,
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
                        auction.user.id.eq(userId),
                        auctionLike.id.isNotNull()
                    ))
            )
            .from(auctionLike)
            .join(auctionLike.auction, auction)
            .join(auction.category, category)
            .orderBy(auctionLike.id.desc())
            .limit(cursorRequestDto.size() + 1)
            .fetch();
    }

    @Override
    public List<RecentAuctionResponseDto> findAllRecentWithCursor(Long userId,
        CursorRequestDto cursorRequestDto) {
            return jpaQueryFactory
                .select(
                    Projections.constructor(
                        RecentAuctionResponseDto.class,
                        recentAuction.id,
                        recentAuction.createdAt,
                        recentAuction.modifiedAt,
                        Projections.constructor(
                            AuctionSimpleResponseDto.class,
                            auction.id,
                            auction.title,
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
                            auction.user.id.eq(userId),
                            recentAuction.id.isNotNull()
                        ))
                )
                .from(recentAuction)
                .join(recentAuction.auction, auction)
                .join(auction.category, category)
                .orderBy(recentAuction.id.desc())
                .limit(cursorRequestDto.size() + 1)
                .fetch();
    }

    @Override
    public List<AuctionReminderResponseDto> findAllReminderWithCursor(Long userId,
        CursorRequestDto cursorRequestDto) {
        return jpaQueryFactory
            .select(
                Projections.constructor(
                    AuctionReminderResponseDto.class,
                    auctionReminder.id,
                    auctionReminder.reminderType,
                    auctionReminder.notifyAt,
                    auctionReminder.reminderStatus,
                    Projections.constructor(
                        AuctionSimpleResponseDto.class,
                        auction.id,
                        auction.title,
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
                        auction.user.id.eq(userId),
                        auctionReminder.id.isNotNull()
                    ))
            )
            .from(auctionReminder)
            .join(auctionReminder.auction, auction)
            .join(auction.category, category)
            .where(auctionReminder.reminderStatus.eq(ReminderStatus.PENDING))
            .orderBy(auctionReminder.id.desc())
            .limit(cursorRequestDto.size() + 1)
            .fetch();
    }

    @Override
    public void updateAuctionStatus() {
        LocalDateTime now = LocalDateTime.now();
        jpaQueryFactory
            .update(auction)
            .set(auction.auctionStatus,
                new CaseBuilder()
                    .when(auction.endAt.loe(now)).then(AuctionStatus.EXPIRED)
                    .when(auction.startAt.loe(now)).then(AuctionStatus.PROGRESS)
                    .when(auction.openAt.loe(now)).then(AuctionStatus.OPENED)
                    .otherwise(auction.auctionStatus))
            .where(
                auction.auctionStatus.in(AuctionStatus.READY, AuctionStatus.OPENED,
                    AuctionStatus.PROGRESS),
                auction.endAt.loe(now)
                    .or(auction.startAt.loe(now))
                    .or(auction.openAt.loe(now))
            ).execute();
    }

    @Override
    public List<AuctionSimpleResponseDto> findAllUsersAuctions(Long userId,
        CursorRequestDto cursorRequestDto) {
        return jpaQueryFactory
            .select(Projections.constructor(
                AuctionSimpleResponseDto.class,
                auction.id,
                auction.title,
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
                auction.user.id.eq(userId),
                auctionLike.id.isNotNull()
            ))
            .from(auction)
            .join(auction.category, category)
            .leftJoin(auctionLike).on(
                auctionLike.auction.eq(auction)
                    .and(auctionLike.user.id.eq(userId)))
            .where(
                auction.user.id.eq(userId)
            )
            .orderBy(auction.id.desc())
            .limit(cursorRequestDto.size() + 1)
            .fetch();
    }

    private BooleanExpression inCategories(List<Long> categoryIds) {
        if (categoryIds == null || categoryIds.isEmpty()) {
            return null;
        }
        return auction.category.id.in(categoryIds);
    }

    private BooleanExpression eqAuctionStatus(String auctionStatus) {
        if (!StringUtils.hasText(auctionStatus)) {
            return null;
        }

        String status = auctionStatus.trim().toUpperCase();
        if ("PAST".equalsIgnoreCase(status)) {
            return auction.auctionStatus.in(AuctionStatus.SOLD, AuctionStatus.EXPIRED);
        }

        return auction.auctionStatus.eq(AuctionStatus.valueOf(status));
    }

//    private void applyDynamicJoin(JPQLQuery<?> query, AuctionRequestDto auctionRequestDto) {
//        if (auctionRequestDto.nickname() != null) {
//            query.join(auction.user);
//        }
//    }

    @Deprecated
    private BooleanExpression eqNickname(String nickname) {
        return (StringUtils.hasText(nickname)) ? user.nickname.contains(nickname) : null;
    }

    @Deprecated
    private BooleanExpression cursorFilter(Long cursorId, String by) {
        if (cursorId == null) {
            return null;
        }
        return isDescending(by)
            ? auction.id.lt(cursorId)
            : auction.id.gt(cursorId);
    }

    @Deprecated
    private OrderSpecifier<?> getAuctionOrderSpecifier(String by) {
        Order direction = isDescending(by)
            ? Order.DESC : Order.ASC;

        return new OrderSpecifier<>(direction, auction.id);
    }
    @Deprecated
    private boolean isDescending(String by) {
        return "latest".equals(by.toLowerCase().trim());
    }
}
