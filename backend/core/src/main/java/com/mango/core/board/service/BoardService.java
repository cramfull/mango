package com.mango.core.board.service;

import com.mango.core.board.dto.request.BoardListRequestDto;
import com.mango.core.board.dto.request.CreateBoardRequestDto;
import com.mango.core.board.dto.request.UpdateBoardRequestDto;
import com.mango.core.board.dto.response.BoardListResponseDto;
import com.mango.core.board.dto.response.CreateBoardResponseDto;
import com.mango.core.board.dto.response.BoardDetailResponseDto;
import com.mango.core.board.dto.response.RecentBoardResponseDto;
import com.mango.core.board.dto.response.UpdateBoardResponseDto;
import com.mango.core.common.dto.CursorPageResponseDto;
import com.mango.core.common.dto.ListResponseDto;
import java.util.List;

public interface BoardService {

    CreateBoardResponseDto saveBoard(CreateBoardRequestDto createBoardRequestDto, Long userId);

    UpdateBoardResponseDto updateBoard(Long boardId, Long userId,
        UpdateBoardRequestDto updateBoardRequestDto);

    void deleteBoard(Long boardId, Long userId);

    BoardDetailResponseDto getBoardDetail(Long boardId, Long userId);

    ListResponseDto<RecentBoardResponseDto> getRecentBoards(Long userId);

    CursorPageResponseDto<BoardListResponseDto> getBoardList(
        BoardListRequestDto boardListRequestDto);

    CursorPageResponseDto<BoardListResponseDto> getBoardListByUserId(
        BoardListRequestDto boardListRequestDto, Long userId);
}
