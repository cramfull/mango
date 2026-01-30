package com.mango.auction.auction.repository;

import com.mango.auction.auction.entity.AuctionLike;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AuctionLikeRepository extends JpaRepository<AuctionLike, Long> {

    boolean existsByUserIdAndAuctionId(Long userId, Long auctionId);

    Optional<AuctionLike> findByUserIdAndAuctionId(Long userId, Long auctionId);

    @Query("SELECT al.auction.id FROM AuctionLike al WHERE al.user.id = :userId")
    List<Long> findAllAuctionIdsByUserId(@Param("userId") Long userId);

}
