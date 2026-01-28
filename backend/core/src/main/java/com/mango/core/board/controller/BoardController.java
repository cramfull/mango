package com.mango.core.board.controller;

import com.mango.core.board.dto.request.BoardListRequestDto;
import com.mango.core.board.dto.request.CreateBoardRequestDto;
import com.mango.core.board.dto.request.UpdateBoardRequestDto;
import com.mango.core.board.dto.response.BoardListResponseDto;
import com.mango.core.board.dto.response.CreateBoardResponseDto;
import com.mango.core.board.dto.response.BoardDetailResponseDto;
import com.mango.core.board.dto.response.RecentBoardResponseDto;
import com.mango.core.board.dto.response.UpdateBoardResponseDto;
import com.mango.core.board.service.BoardService;
import com.mango.core.common.dto.BaseResponse;
import com.mango.core.common.dto.CursorPageResponseDto;
import com.mango.core.common.dto.ListResponseDto;
import jakarta.validation.Valid;
import java.net.URI;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

//TODO. 인증 개발 시 권한 처리하기
@RestController
@RequestMapping("/api/v1/boards")
@RequiredArgsConstructor
public class BoardController {

    private final BoardService boardService;

    @PostMapping
    public ResponseEntity<BaseResponse<CreateBoardResponseDto>> saveBoard(
        @RequestBody @Valid CreateBoardRequestDto createBoardRequestDto,
        @RequestHeader("X-USER-ID") Long userId) {

        CreateBoardResponseDto createBoardResponseDto = boardService.saveBoard(
            createBoardRequestDto,
            userId);

        URI location = ServletUriComponentsBuilder
            .fromCurrentRequest()
            .path("/{id}")
            .buildAndExpand(createBoardResponseDto.boardId())
            .toUri();

        return ResponseEntity.created(location)
            .body(BaseResponse.success("게시글 작성에 성공했습니다.", createBoardResponseDto));
    }

    @PatchMapping("/{boardId}")
    public ResponseEntity<BaseResponse<UpdateBoardResponseDto>> updateBoard(
        @PathVariable long boardId, @RequestBody @Valid
    UpdateBoardRequestDto updateBoardRequestDto, @RequestHeader("X-USER-ID") Long userId) {

        UpdateBoardResponseDto updateBoardResponseDto = boardService.updateBoard(boardId,
            userId,
            updateBoardRequestDto); // TODO. 권한

        return ResponseEntity.ok(BaseResponse.success("게시글 수정에 성공했습니다.", updateBoardResponseDto));
    }

    @DeleteMapping("/{boardId}")
    public ResponseEntity<BaseResponse<Void>> deleteBoard(@PathVariable Long boardId,
        @RequestHeader("X-USER-ID") Long userId) {

        boardService.deleteBoard(boardId, userId);

        return ResponseEntity.ok(BaseResponse.success("게시글 삭제에 성공했습니다."));
    }

    @GetMapping("/{boardId}")
    public ResponseEntity<BaseResponse<BoardDetailResponseDto>> getBoardDetail(
        @PathVariable Long boardId, @RequestHeader("X-USER-ID") Long userId) {
        BoardDetailResponseDto boardDetailResponseDto = boardService.getBoardDetail(boardId,
            userId);

        return ResponseEntity.ok(BaseResponse.success("게시글 조회에 성공했습니다.", boardDetailResponseDto));
    }

    @GetMapping("/history")
    public ResponseEntity<BaseResponse<ListResponseDto<RecentBoardResponseDto>>> getRecentBoards(
        @RequestHeader("X-USER-ID") Long userId) {
        ListResponseDto<RecentBoardResponseDto> listResponseDto = boardService.getRecentBoards(userId);

        return ResponseEntity.ok(BaseResponse.success("최근 본 게시글 목록 조회에 성공했습니다.", listResponseDto));
    }

    @GetMapping
    public ResponseEntity<BaseResponse<CursorPageResponseDto<BoardListResponseDto>>> getBoardList(
        @ModelAttribute @Valid
        BoardListRequestDto boardListRequestDto) {

        CursorPageResponseDto<BoardListResponseDto> cursorPageResponseDto = boardService.getBoardList(
            boardListRequestDto);

        return ResponseEntity.ok(BaseResponse.success("게시글 목록 조회에 성공했습니다.", cursorPageResponseDto));
    }

    @GetMapping("/users")
    public ResponseEntity<BaseResponse<CursorPageResponseDto<BoardListResponseDto>>> getBoardListByUser(
        BoardListRequestDto boardListRequestDto, @RequestHeader("X-USER-ID") Long userId) {

        CursorPageResponseDto<BoardListResponseDto> cursorPageResponseDto = boardService.getBoardListByUserId(
            boardListRequestDto, userId);

        return ResponseEntity.ok(
            BaseResponse.success("유저가 작성한 게시글 목록 조회에 성공했습니다.", cursorPageResponseDto));
    }
}
