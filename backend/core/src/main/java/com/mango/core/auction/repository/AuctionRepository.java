package com.mango.core.auction.repository;

import com.mango.core.auction.entity.Auction;
import com.mango.core.auction.repository.query.AuctionQueryRepository;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuctionRepository extends JpaRepository<Auction, Long> , AuctionQueryRepository {

}
