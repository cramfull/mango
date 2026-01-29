package com.mango.core.board.repository.query;

import com.mango.core.board.dto.request.BoardListRequestDto;
import com.mango.core.board.dto.response.BoardListResponseDto;
import com.mango.core.board.entity.Board;
import com.mango.core.shorts.dto.response.BoardShortsResponseDto;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface BoardQueryRepository {

    Optional<Board> findDetailById(Long boardId);

    List<Board> findBoardByBoardIdList(List<Long> boardIdList);

    List<BoardListResponseDto> findAllByCursor(BoardListRequestDto boardListRequestDto);

    List<BoardListResponseDto> findAllByCursorAndUserId(BoardListRequestDto boardListRequestDto,
        Long userId);

    Map<Long, BoardShortsResponseDto> findAllShortsBulk(List<Long> boardIdList, Long userId);

}
