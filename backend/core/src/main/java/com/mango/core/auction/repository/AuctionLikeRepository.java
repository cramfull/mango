package com.mango.core.auction.repository;

import com.mango.core.auction.entity.AuctionLike;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuctionLikeRepository extends JpaRepository<AuctionLike, Long> {

    boolean existsByUserIdAndAuctionId(Long userId, Long auctionId);

    Optional<AuctionLike> findByUserIdAndAuctionId(Long userId, Long auctionId);
}
