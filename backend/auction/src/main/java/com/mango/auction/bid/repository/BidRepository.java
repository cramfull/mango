package com.mango.auction.bid.repository;

import com.mango.auction.bid.entity.Bid;
import com.mango.auction.bid.repository.query.BidQueryRepository;
import com.mango.auction.user.entity.User;
import feign.Param;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface BidRepository extends JpaRepository<Bid, Long>, BidQueryRepository {

    @Query("select count(b) > 0 from Bid b join b.auction a where b.id=:bidId and a.user.id = :userId")
    boolean isSeller(Long userId, Long bidId);

    @Query("select a.user from Bid b join b.auction a where b.id = :bidId")
    Optional<User> findSellerByBidId(@Param("bidId") Long bidId);

}
