package com.mango.core.board.repository.query;

import java.util.List;

public interface RecentBoardQueryRepository {

    List<Long> findRecentBoardId(Long userId, List<Long> excludeIdList, int limit);
}
