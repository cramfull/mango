package com.mango.core.board.repository;

import com.mango.core.board.entity.Board;
import com.mango.core.board.repository.query.BoardQueryRepository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BoardRepository extends JpaRepository<Board, Long>, BoardQueryRepository {

    @Query("SELECT b.id FROM Board b WHERE b.user.id = :userId")
    List<Long> findIdByUserId(Long userId);
}
