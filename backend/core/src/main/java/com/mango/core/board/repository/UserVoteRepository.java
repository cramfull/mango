package com.mango.core.board.repository;

import com.mango.core.board.entity.UserVote;
import org.springframework.data.jpa.repository.JpaRepository;

public interface  UserVoteRepository extends JpaRepository<UserVote, Long> {

}
