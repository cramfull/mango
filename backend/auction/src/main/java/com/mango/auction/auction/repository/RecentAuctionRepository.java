package com.mango.auction.auction.repository;

import com.mango.auction.auction.entity.RecentAuction;
import com.mango.auction.auction.repository.query.RecentAuctionQueryRepository;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RecentAuctionRepository extends JpaRepository<RecentAuction, Long> ,
    RecentAuctionQueryRepository {

}
