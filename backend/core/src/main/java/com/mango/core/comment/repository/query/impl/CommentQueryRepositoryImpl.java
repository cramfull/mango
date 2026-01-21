package com.mango.core.comment.repository.query.impl;

import com.mango.core.comment.entity.Comment;
import com.mango.core.comment.repository.query.CommentQueryRepository;
import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Slice;

@RequiredArgsConstructor
public class CommentQueryRepositoryImpl implements CommentQueryRepository {

    private final JPAQueryFactory queryFactory;

}
