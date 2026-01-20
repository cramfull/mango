package com.mango.core.board.repository.query.impl;

import static com.mango.core.board.entity.QBoard.board;
import static com.mango.core.category.entity.QCategory.category;
import static com.mango.core.user.entity.QUser.user;

import com.mango.core.board.entity.Board;
import com.mango.core.board.repository.query.BoardQueryRepository;
import com.querydsl.jpa.impl.JPAQueryFactory;
import java.util.Optional;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
public class BoardQueryRepositoryImpl implements BoardQueryRepository {

    private final JPAQueryFactory queryFactory;

    @Override
    public Optional<Board> findDetailById(Long boardId) {
        return Optional.ofNullable(
            queryFactory
                .selectFrom(board)
                .join(board.category, category).fetchJoin()
                .join(board.user, user).fetchJoin()
                .where(board.id.eq(boardId))
                .fetchOne()
        );
    }
}
