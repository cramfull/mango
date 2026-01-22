package com.mango.core.board.repository.query.impl;


import static com.mango.core.board.entity.QRecentBoard.recentBoard;

import com.mango.core.board.repository.query.RecentBoardQueryRepository;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.jpa.impl.JPAQueryFactory;
import java.util.List;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
public class RecentBoardQueryRepositoryImpl implements RecentBoardQueryRepository {

    private final JPAQueryFactory queryFactory;

    @Override
    public List<Long> findRecentBoardId(Long userId, List<Long> excludeIdList, int limit) {
        return queryFactory
            .select(recentBoard.board.id)
            .from(recentBoard)
            .where(
                recentBoard.user.id.eq(userId),
                checkNullExcludeIdList(excludeIdList)
            )
            .orderBy(recentBoard.createdAt.desc())
            .limit(limit)
            .fetch();
    }

    private BooleanExpression checkNullExcludeIdList(List<Long> excludeIdList) {
        return (excludeIdList == null || excludeIdList.isEmpty())
            ? null
            : recentBoard.board.id.notIn(excludeIdList);
    }
}
