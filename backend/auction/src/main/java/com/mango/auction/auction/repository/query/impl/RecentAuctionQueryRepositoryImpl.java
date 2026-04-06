package com.mango.auction.auction.repository.query.impl;

import static com.mango.auction.auction.entity.QRecentAuction.recentAuction;

import com.mango.auction.auction.repository.query.RecentAuctionQueryRepository;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.jpa.impl.JPAQueryFactory;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class RecentAuctionQueryRepositoryImpl implements RecentAuctionQueryRepository {

    private final JPAQueryFactory jpaQueryFactory;


    @Override
    public List<Long> findRecentAuctionId(Long userId, List<Long> mostRecentIds, int limit) {
        return jpaQueryFactory
            .select(recentAuction.auction.id)
            .from(recentAuction)
            .where(
                recentAuction.user.id.eq(userId),
                excludeIdsIfExist(mostRecentIds)
            )
            .orderBy(recentAuction.createdAt.desc())
            .limit(limit)
            .fetch();
    }

    private BooleanExpression excludeIdsIfExist(List<Long> mostRecentIds) {
        return (mostRecentIds == null || mostRecentIds.isEmpty())
            ? null
            : recentAuction.auction.id.notIn(mostRecentIds);
    }
}
