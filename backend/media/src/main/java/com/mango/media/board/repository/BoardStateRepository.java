package com.mango.media.board.repository;

import com.mango.media.board.entity.BoardState;
import com.mango.media.board.entity.BoardStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BoardStateRepository extends JpaRepository<BoardState, Long> {

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE BoardState b SET b.completedMediaCount = b.completedMediaCount + 1 WHERE b.id = :id")
    void incrementCompletedMediaCount(@Param("id") Long id);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE BoardState b SET b.mediaStatus = :status WHERE b.id = :id")
    void updateMediaStatus(@Param("id") Long id, @Param("status") BoardStatus status);
}
