package com.mango.core.auction.repository;

import com.mango.core.auction.entity.RecentAuction;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RecentAuctionRepository extends JpaRepository<RecentAuction, Long> {

}
