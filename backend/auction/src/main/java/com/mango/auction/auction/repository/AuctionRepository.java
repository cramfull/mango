package com.mango.auction.auction.repository;

import com.mango.auction.auction.entity.Auction;
import com.mango.auction.auction.repository.query.AuctionQueryRepository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AuctionRepository extends JpaRepository<Auction, Long>, AuctionQueryRepository {

    @Query("SELECT a.id FROM Auction a WHERE a.user.id = :userId")
    List<Long> findAllIdsByUserId(@Param("userId") Long userId);

    @Query(value = "SELECT a.id FROM auctions a " +
        "WHERE a.auction_status IN ('READY', 'OPENED', 'PROGRESS') " +
        "ORDER BY RAND() LIMIT :limit",
        nativeQuery = true)
    List<Long> findRandomIds(int limit);

    @Query("SELECT DISTINCT a FROM Auction a LEFT JOIN FETCH a.productMedia pm LEFT JOIN FETCH pm.media WHERE a.id IN :ids")
    List<Auction> findAllWithMedia(@Param("ids") List<Long> ids);
}
