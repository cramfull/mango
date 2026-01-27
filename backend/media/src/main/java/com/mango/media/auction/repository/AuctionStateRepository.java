package com.mango.media.auction.repository;

import com.mango.media.auction.entity.AuctionMediaStatus;
import com.mango.media.auction.entity.AuctionState;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AuctionStateRepository extends JpaRepository<AuctionState, Long> {

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE AuctionState a SET a.completedMediaCount = a.completedMediaCount + 1 WHERE a.id = :id")
    void incrementCompletedMediaCount(@Param("id") Long id);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE AuctionState a SET a.mediaStatus = :status WHERE a.id = :id")
    void updateMediaStatus(@Param("id") Long id, @Param("status") AuctionMediaStatus status);
}
