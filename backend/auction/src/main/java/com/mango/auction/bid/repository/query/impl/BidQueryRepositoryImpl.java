package com.mango.auction.bid.repository.query.impl;

import static com.mango.auction.auction.entity.QAuction.auction;
import static com.mango.auction.auction.entity.QAuctionLike.auctionLike;
import static com.mango.auction.bid.entity.QBid.bid;
import static com.mango.auction.category.entity.QCategory.category;

import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.bid.entity.Bid;
import com.mango.auction.bid.repository.query.BidQueryRepository;
import com.mango.auction.category.dto.response.CategoryResponseDto;
import com.querydsl.core.types.Projections;
import com.querydsl.jpa.impl.JPAQueryFactory;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class BidQueryRepositoryImpl implements BidQueryRepository {

    private final JPAQueryFactory jpaQueryFactory;
    @Override
    public List<AuctionSimpleResponseDto> findAllUsersBids(Long userId) {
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
            .from(bid)
            .join(bid.auction, auction)
            .join(auction.category, category)
            .leftJoin(auctionLike).on(
                auctionLike.auction.eq(auction)
                    .and(auctionLike.user.id.eq(userId))
            )
            .where(bid.user.id.eq(userId))
            .orderBy(bid.id.desc())
            .fetch();
    }
}
