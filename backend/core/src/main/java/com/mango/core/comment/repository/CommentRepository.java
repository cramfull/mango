package com.mango.core.comment.repository;

import com.mango.core.comment.entity.Comment;
import com.mango.core.comment.repository.query.CommentQueryRepository;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CommentRepository extends JpaRepository<Comment, Long>, CommentQueryRepository {

    Long countByBoardId(Long boardId);

    Long getBoardIdById(Long commentId);

    Long getUserIdById(Long commentId);
}
