package com.mango.core.board.repository;

import com.mango.core.board.entity.Vote;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VoteRepository extends JpaRepository<Vote, Long> {

    Optional<Vote> findByBoardId(Long boardId);
}
