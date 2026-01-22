package com.mango.core.board.repository.query;

import com.mango.core.board.entity.Board;
import java.util.List;
import java.util.Optional;

public interface BoardQueryRepository {

    Optional<Board> findDetailById(Long boardId);

    List<Board> findBoardByBoardIdList(List<Long> boardIdList);
}
