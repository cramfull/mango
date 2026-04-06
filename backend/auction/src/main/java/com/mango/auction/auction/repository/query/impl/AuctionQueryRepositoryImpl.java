package com.mango.auction.auction.repository.query.impl;

import static com.mango.auction.auction.entity.QAuction.auction;
import static com.mango.auction.auction.entity.QAuctionLike.auctionLike;
import static com.mango.auction.auction.entity.QAuctionReminder.auctionReminder;
import static com.mango.auction.auction.entity.QRecentAuction.recentAuction;
import static com.mango.auction.bid.entity.QBid.bid;
import static com.mango.auction.category.entity.QCategory.category;
import static com.mango.auction.media.entity.QMedia.media;
import static com.mango.auction.media.entity.QProductMedia.productMedia;
import static com.mango.auction.user.entity.QUser.user;

import com.mango.auction.auction.constant.AuctionLikeSortType;
import com.mango.auction.auction.constant.AuctionReminderSortType;
import com.mango.auction.auction.constant.AuctionSortType;
import com.mango.auction.auction.dto.query.AuctionStatusUpdateDto;
import com.mango.auction.auction.dto.request.AuctionLikeRequestDto;
import com.mango.auction.auction.dto.request.AuctionReminderRequestDto;
import com.mango.auction.auction.dto.request.AuctionRequestDto;
import com.mango.auction.auction.dto.response.AuctionDetailResponseDto;
import com.mango.auction.auction.dto.response.AuctionLikeResponseDto;
import com.mango.auction.auction.dto.response.AuctionReminderResponseDto;
import com.mango.auction.auction.dto.response.AuctionShortsResponseDto;
import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.auction.dto.response.RecentAuctionResponseDto;
import com.mango.auction.auction.dto.response.SellerResponseDto;
import com.mango.auction.auction.entity.Auction;
import com.mango.auction.auction.entity.AuctionStatus;
import com.mango.auction.auction.entity.ReminderStatus;
import com.mango.auction.auction.entity.ReminderType;
import com.mango.auction.auction.repository.query.AuctionQueryRepository;
import com.mango.auction.bid.dto.response.BidSimpleResponseDto;
import com.mango.auction.bid.entity.EscrowStatus;
import com.mango.auction.category.dto.response.CategoryResponseDto;
import com.mango.auction.common.dto.CursorRequestDto;
import com.mango.auction.media.dto.response.BoardMediaResponseDto;
import com.mango.auction.media.entity.QMedia;
import com.mango.auction.media.entity.QProductMedia;
import com.mango.auction.user.dto.response.WriterResponseDto;
import com.querydsl.core.types.Expression;
import com.querydsl.core.types.ExpressionUtils;
import com.querydsl.core.types.Projections;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.core.types.dsl.CaseBuilder;
import com.querydsl.core.types.dsl.Expressions;
import com.querydsl.jpa.JPAExpressions;
import com.querydsl.jpa.impl.JPAQueryFactory;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.util.StringUtils;

@RequiredArgsConstructor
public class AuctionQueryRepositoryImpl implements AuctionQueryRepository {

    private final JPAQueryFactory jpaQueryFactory;

    @Override
    public Optional<AuctionDetailResponseDto> findAuctionDetail(Long userId, Long auctionId) {
        QProductMedia subProductMedia = new QProductMedia("subProductMedia");
        QMedia subMedia = new QMedia("subMedia");

        return Optional.ofNullable(
            jpaQueryFactory
                .select(Projections.constructor(
                    AuctionDetailResponseDto.class,
                    Projections.constructor(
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
                        isAuctionMine(userId),
                        isAuctionLike(userId),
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
                            getEscrowStatusIfBidOwner(userId),
                            bid.createdAt
                        )
                    ),
                    auction.description,
                    auction.freshness.intValue(),
                    Projections.constructor(
                        SellerResponseDto.class,
                        user.id,
                        user.nickname,
                        user.profileImage
                    ),
                    Expressions.nullExpression(List.class)
                ))
                .from(auction)
                .join(auction.category, category)
                .join(auction.user, user)
                .leftJoin(bid).on(bid.auction.eq(auction)
                    .and(auction.auctionStatus.eq(AuctionStatus.SOLD))
                )
                .where(auction.id.eq(auctionId))
                .fetchOne()
        );
    }

    @Override
    public Optional<Auction> findDetailById(Long auctionId) {
        return Optional.ofNullable(
            jpaQueryFactory
                .selectFrom(auction)
                .join(auction.category, category).fetchJoin()
                .join(auction.user, user).fetchJoin()
                .leftJoin(auction.productMedia, productMedia).fetchJoin()
                .leftJoin(productMedia.media, media).fetchJoin()
                .where(auction.id.eq(auctionId))
                .fetchOne()
        );
    }

    @Override
    public List<AuctionSimpleResponseDto> findAllWithCursor(Long userId,
        AuctionRequestDto auctionRequestDto) {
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
                isAuctionMine(userId),
                isAuctionLike(userId),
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
                    getEscrowStatusIfBidOwner(userId),
                    bid.createdAt
                )
            ))
            .from(auction)
            .join(auction.category, category)
            .leftJoin(bid).on(bid.auction.eq(auction)
                .and(auction.auctionStatus.eq(AuctionStatus.SOLD))
            )
            .where(
                inCategories(auctionRequestDto.categoryIds()),
                eqAuctionStatus(auctionRequestDto.status()),
                sortType.getCursorFilter().apply(auctionRequestDto)
            )
            .orderBy(sortType.getOrderSpecifier().apply(auctionRequestDto))
            .limit(auctionRequestDto.size() + 1)
            .fetch();
    }

    private BooleanExpression isAuctionMine(Long loginUserId) {
        if (loginUserId == null) {
            return Expressions.asBoolean(false);
        }
        return auction.user.id.eq(loginUserId);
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

    private BooleanExpression ltAuctionId(Long cursorId) {
        return (cursorId == null) ? null : auction.id.lt(cursorId);
    }

    @Override
    public List<AuctionLikeResponseDto> findAllLikesWithCursor(Long userId,
        AuctionLikeRequestDto auctionLikeRequestDto) {
        AuctionLikeSortType sortType = auctionLikeRequestDto.by();
        QProductMedia subProductMedia = new QProductMedia("subProductMedia");
        QMedia subMedia = new QMedia("subMedia");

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
                        isAuctionMine(userId),
                        isAuctionLike(userId),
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
                            getEscrowStatusIfBidOwner(userId),
                            bid.createdAt
                        )
                    ))
            )
            .from(auctionLike)
            .join(auctionLike.auction, auction)
            .join(auction.category, category)
            .leftJoin(bid).on(bid.auction.eq(auction)
                .and(auction.auctionStatus.eq(AuctionStatus.SOLD))
            )
            .where(
                auctionLike.user.id.eq(userId),
                sortType.getCursorFilter().apply(auctionLikeRequestDto)
            )
            .orderBy(sortType.getOrderSpecifier().get())
            .limit(auctionLikeRequestDto.size() + 1)
            .fetch();
    }

    private BooleanExpression ltAuctionLikeId(Long cursorId) {
        return (cursorId == null) ? null : auctionLike.id.lt(cursorId);
    }

    @Override
    public List<Long> findRecentlyFinishedAuctionIds() {
        return jpaQueryFactory
            .select(auction.id)
            .from(auction)
            .where(
                auction.auctionStatus.eq(AuctionStatus.EXPIRED)
                    .or(auction.auctionStatus.eq(AuctionStatus.SOLD)),
                auction.endAt.after(LocalDateTime.now().minusMinutes(1).minusSeconds(20))
            )
            .fetch();
    }

    @Deprecated
    @Override
    public List<RecentAuctionResponseDto> findAllRecentWithCursor(Long userId,
        CursorRequestDto cursorRequestDto) {
        QProductMedia subProductMedia = new QProductMedia("subProductMedia");
        QMedia subMedia = new QMedia("subMedia");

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
                        isAuctionMine(userId),
                        isAuctionLike(userId),
                        isAuctionReminder(userId),
                        countAuctionReminders(),
                        countAuctionLikes(),
                        auction.mediaStatus,
                        auction.totalMediaCount,
                        auction.completedMediaCount
                    ))
            )
            .from(recentAuction)
            .join(recentAuction.auction, auction)
            .join(auction.category, category)
            .where(
                recentAuction.user.id.eq(userId),
                ltAuctionId(cursorRequestDto.cursorId()))
            .orderBy(recentAuction.auction.id.desc())
            .limit(cursorRequestDto.size() + 1)
            .fetch();
    }

    @Override
    public List<AuctionReminderResponseDto> findAllReminderWithCursor(Long userId,
        AuctionReminderRequestDto auctionReminderRequestDto) {
        AuctionReminderSortType sortType = auctionReminderRequestDto.by();
        QProductMedia subProductMedia = new QProductMedia("subProductMedia");
        QMedia subMedia = new QMedia("subMedia");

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
                        isAuctionMine(userId),
                        isAuctionLike(userId),
                        isAuctionReminder(userId),
                        countAuctionReminders(),
                        countAuctionLikes(),
                        auction.mediaStatus,
                        auction.totalMediaCount,
                        auction.completedMediaCount,
                        Expressions.nullExpression(BidSimpleResponseDto.class)
                    ))
            )
            .from(auctionReminder)
            .join(auctionReminder.auction, auction)
            .join(auction.category, category)
            .where(
                auctionReminder.user.id.eq(userId),
                auctionReminder.reminderStatus.eq(ReminderStatus.PENDING),
                auctionReminder.reminderType.eq(ReminderType.PROGRESS),
                sortType.getCursorFilter().apply(auctionReminderRequestDto)
            )
            .orderBy(sortType.getOrderSpecifier().get())
            .limit(auctionReminderRequestDto.size() + 1)
            .fetch();
    }

    private BooleanExpression ltAuctionReminderId(Long cursorId) {
        return (cursorId == null) ? null : auctionReminder.id.lt(cursorId);
    }

    @Override
    public List<AuctionStatusUpdateDto> updateAndGetAuctionStatus(LocalDateTime now) {

        List<AuctionStatusUpdateDto> updateTargets = jpaQueryFactory
            .select(Projections.constructor(AuctionStatusUpdateDto.class,
                auction.user.id,
                auction.id,
                auction.title,
                buildAuctionStatusCase(now)
            ))
            .from(auction)
            .where(
                needToChangeStatus(now)
            )
            .fetch();

        if (updateTargets.isEmpty()) {
            return List.of();
        }

        List<Long> updateTargetIds = updateTargets.stream().map(AuctionStatusUpdateDto::auctionId)
            .toList();

        jpaQueryFactory
            .update(auction)
            .set(auction.auctionStatus, buildAuctionStatusCase(now))
            .set(auction.modifiedAt, now)
            .where(auction.id.in(updateTargetIds))
            .execute();

        return updateTargets;
    }

    private Expression<AuctionStatus> buildAuctionStatusCase(LocalDateTime now) {
        return new CaseBuilder()
            .when(auction.endAt.loe(now)).then(AuctionStatus.EXPIRED)
            .when(auction.startAt.loe(now)).then(AuctionStatus.PROGRESS)
            .when(auction.openAt.loe(now)).then(AuctionStatus.OPENED)
            .otherwise(auction.auctionStatus);
    }

    private BooleanExpression needToChangeStatus(LocalDateTime now) {
        return
            // 1. 종료 되어야 함 (상태가 아직 EXPIRED가 아닌데, 종료 시간이 지난 경우)
            (auction.auctionStatus.in(AuctionStatus.READY, AuctionStatus.OPENED, AuctionStatus.PROGRESS).and(auction.endAt.loe(now)))
                .or(
                    // 2. 시작(진행) 되어야 함 (상태가 OPENED인데, 시작 시간이 지난 경우)
                    auction.auctionStatus.eq(AuctionStatus.OPENED).and(auction.startAt.loe(now))
                )
                .or(
                    // 3. 오픈 되어야 함 (상태가 READY인데, 오픈 시간이 지난 경우)
                    auction.auctionStatus.eq(AuctionStatus.READY).and(auction.openAt.loe(now))
                );
    }

    @Override
    public List<AuctionSimpleResponseDto> findAllUsersAuctions(Long userId, Long loginUserId,
        CursorRequestDto cursorRequestDto) {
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
                isAuctionMine(loginUserId),
                isAuctionLike(loginUserId),
                isAuctionReminder(loginUserId),
                countAuctionReminders(),
                countAuctionLikes(),
                auction.mediaStatus,
                auction.totalMediaCount,
                auction.completedMediaCount,
                Projections.constructor(
                    BidSimpleResponseDto.class,
                    bid.id,
                    bid.price,
                    getEscrowStatusIfBidOwner(userId),
                    bid.createdAt
                )
            ))
            .from(auction)
            .join(auction.category, category)
            .leftJoin(bid).on(bid.auction.eq(auction)
                .and(auction.auctionStatus.eq(AuctionStatus.SOLD))
            )
            .where(
                auction.user.id.eq(userId),
                ltAuctionId(cursorRequestDto.cursorId())
            )
            .orderBy(auction.id.desc())
            .limit(cursorRequestDto.size() + 1)
            .fetch();
    }

    @Override
    public List<AuctionSimpleResponseDto> findAuctionsWithAuctionIds(Long userId,
        List<Long> auctionIds) {
        if (auctionIds == null || auctionIds.isEmpty()) {
            return List.of();
        }

        QProductMedia subProductMedia = new QProductMedia("subProductMedia");
        QMedia subMedia = new QMedia("subMedia");

        return jpaQueryFactory
            .select(
                Projections.constructor(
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
                    isAuctionMine(userId),
                    isAuctionLike(userId),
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
                        getEscrowStatusIfBidOwner(userId),
                        bid.createdAt
                    )
                ))
            .from(auction)
            .join(auction.category, category)
            .leftJoin(bid).on(bid.auction.eq(auction)
                .and(auction.auctionStatus.eq(AuctionStatus.SOLD))
            )
            .where(auction.id.in(auctionIds))
            .fetch();
    }

    @Override
    public List<AuctionShortsResponseDto> findAllShorts(Long userId, List<Long> auctionIdList) {
        if (auctionIdList == null || auctionIdList.isEmpty()) {
            return Collections.emptyList();
        }

        return jpaQueryFactory
            .select(Projections.constructor(AuctionShortsResponseDto.class,
                auction.id,
                Projections.constructor(WriterResponseDto.class, user.id, user.nickname,
                    user.profileImage),
                // 1. 카테고리 정보 조립
                Projections.constructor(CategoryResponseDto.class, category.id, category.name),
                auction.title,
                auction.description,
                // 2. 썸네일 정보 (BoardMediaResponseDto 타입으로 매핑)
                Projections.constructor(BoardMediaResponseDto.class,
                    media.id,
                    media.path,          // mediaUrl
                    media.thumbnailPath, // thumbnailUrl
                    media.type.stringValue()
                ),
                auction.startPrice,
                auction.minPrice,
                auction.freshness,
                auction.viewCount,
                auction.openAt,
                auction.startAt,
                auction.endAt,
                auction.auctionStatus,
                isAuctionLike(userId),
                isAuctionReminder(userId))
            )
            .from(auction)
            .leftJoin(auction.user, user)
            .leftJoin(auction.category, category)
            .leftJoin(auction.productMedia, productMedia).on(productMedia.sequence.eq(1))
            .leftJoin(productMedia.media, media)
            .where(
                auction.id.in(auctionIdList),
                auction.auctionStatus.in(AuctionStatus.OPENED, AuctionStatus.PROGRESS,
                    AuctionStatus.READY)
            )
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

    private Expression<EscrowStatus> getEscrowStatusIfBidOwner(Long userId) {
        if (userId == null) {
            return Expressions.nullExpression(EscrowStatus.class);
        }

        return new CaseBuilder()
            .when(bid.user.id.eq(userId))
            .then(bid.escrowStatus)
            .otherwise((EscrowStatus) null);
    }
}
