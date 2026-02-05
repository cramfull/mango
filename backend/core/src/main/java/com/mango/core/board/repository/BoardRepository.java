package com.mango.core.board.repository;

import com.mango.core.board.entity.Board;
import com.mango.core.board.repository.query.BoardQueryRepository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface BoardRepository extends JpaRepository<Board, Long>, BoardQueryRepository {

    @Query("SELECT b.id FROM Board b WHERE b.user.id = :userId")
    List<Long> findIdByUserId(Long userId);

    @Query(value = "SELECT b.id FROM boards b ORDER BY RAND() LIMIT :limit", nativeQuery = true)
    List<Long> findRandomIds(int limit);

    @Modifying
    @Transactional
    @Query(value = "UPDATE boards b SET b.popularity_score = " +
        "(b.view_count + (b.comment_count * 10)) / POW(TIMESTAMPDIFF(HOUR, b.created_at, NOW()) + 2, 1.2) " +
        "WHERE b.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)", nativeQuery = true)
    void updatePopularityScoresFast();

    @Query("SELECT DISTINCT b FROM Board b LEFT JOIN FETCH b.itemMedia im LEFT JOIN FETCH im.media WHERE b.id IN :ids")
    List<Board> findAllWithMedia(@Param("ids") List<Long> ids);
}
