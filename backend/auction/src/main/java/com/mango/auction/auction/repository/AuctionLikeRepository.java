package com.mango.auction.auction.repository;

import com.mango.auction.auction.entity.AuctionLike;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuctionLikeRepository extends JpaRepository<AuctionLike, Long> {

    boolean existsByUserIdAndAuctionId(Long userId, Long auctionId);

    Optional<AuctionLike> findByUserIdAndAuctionId(Long userId, Long auctionId);
}
