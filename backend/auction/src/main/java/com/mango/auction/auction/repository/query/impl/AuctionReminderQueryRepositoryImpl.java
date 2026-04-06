package com.mango.auction.auction.repository.query.impl;

import static com.mango.auction.auction.entity.QAuction.auction;
import static com.mango.auction.auction.entity.QAuctionReminder.auctionReminder;

import com.mango.auction.auction.dto.query.AuctionReminderTarget;
import com.mango.auction.auction.entity.ReminderStatus;
import com.mango.auction.auction.repository.query.AuctionReminderQueryRepository;
import com.querydsl.core.types.Projections;
import com.querydsl.jpa.impl.JPAQueryFactory;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
public class AuctionReminderQueryRepositoryImpl implements AuctionReminderQueryRepository {

    private final JPAQueryFactory jpaQueryFactory;

    @Override
    public List<AuctionReminderTarget> findAuctionReminderTargets(LocalDateTime now) {
        return jpaQueryFactory.select(
            Projections.constructor(
                AuctionReminderTarget.class,
                auctionReminder.id,
                auctionReminder.user.id,
                auction.id,
                auction.title,
                auction.auctionStatus))
            .from(auctionReminder)
            .join(auctionReminder.auction, auction)
            .where(
                auctionReminder.reminderStatus.eq(ReminderStatus.PENDING),
                auctionReminder.notifyAt.loe(now)
            )
            .fetch();
    }
}
