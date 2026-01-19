package com.mango.core.board.repository;

import com.mango.core.board.entity.RecentBoard;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RecentBoardRepository extends JpaRepository<RecentBoard, Long> {

}
