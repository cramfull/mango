package com.mango.auction.auction.repository.query;

import java.util.List;

public interface RecentAuctionQueryRepository {

    List<Long> findRecentAuctionId(Long userId, List<Long> mostRecentIds, int limit);
}
