package com.mango.core.board.repository;

import com.mango.core.board.entity.RecentBoard;
import com.mango.core.board.repository.query.RecentBoardQueryRepository;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RecentBoardRepository extends JpaRepository<RecentBoard, Long>,
    RecentBoardQueryRepository {

    Optional<RecentBoard> findByUserIdAndBoardId(Long userId, Long boardId);

    List<RecentBoard> findAllByUserIdOrderByModifiedAtDesc(Long userId);
}
