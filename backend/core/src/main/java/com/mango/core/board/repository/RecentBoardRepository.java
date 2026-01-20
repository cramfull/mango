package com.mango.core.board.repository;

import com.mango.core.board.entity.RecentBoard;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RecentBoardRepository extends JpaRepository<RecentBoard, Long> {
    Optional<RecentBoard> findByUserIdAndBoardId(Long userId, Long boardId);
    List<RecentBoard> findAllByUserIdOrderByModifiedAtDesc(Long userId);
    List<RecentBoard> findTop20ByUserIdOrderByModifiedAtDesc(Long userId);
}
