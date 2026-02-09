package com.mango.core.board.repository;

import com.mango.core.board.entity.UserVote;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserVoteRepository extends JpaRepository<UserVote, Long> {

    boolean existsByUserIdAndVoteId(Long userId, Long voteId);

    long countByVoteId(Long voteId);

    long countByVoteIdAndChoice(Long voteId, boolean choice);

    Optional<UserVote> findByUserIdAndVoteId(Long userId, Long voteId);
}
