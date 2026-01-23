package com.mango.auction.auction.repository;

import com.mango.auction.auction.entity.Auction;
import com.mango.auction.auction.repository.query.AuctionQueryRepository;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuctionRepository extends JpaRepository<Auction, Long> , AuctionQueryRepository {

}
