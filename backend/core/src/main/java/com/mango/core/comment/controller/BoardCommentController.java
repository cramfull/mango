package com.mango.core.comment.controller;

import com.mango.core.comment.dto.request.BoardCommentRequestDto;
import com.mango.core.comment.dto.response.BoardCommentResponseDto;
import com.mango.core.comment.dto.response.CommentCountResponseDto;
import com.mango.core.comment.service.CommentService;
import com.mango.core.common.dto.BaseResponse;
import com.mango.core.common.dto.CursorPageResponseDto;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/boards/{boardId}/comments")
public class BoardCommentController {

    private final CommentService commentService;

    @GetMapping
    public ResponseEntity<BaseResponse<CursorPageResponseDto<BoardCommentResponseDto>>> getComments(
        @PathVariable Long boardId,
        @ModelAttribute BoardCommentRequestDto boardCommentRequestDto,
        @RequestHeader("X-USER-ID") Long userId
    ) {
        CursorPageResponseDto<BoardCommentResponseDto> cursorPageResponseDto = commentService.getComments(
            boardId, boardCommentRequestDto, userId);

        return ResponseEntity.ok(BaseResponse.success("댓글 목록 조회에 성공했습니다.", cursorPageResponseDto));
    }

    @GetMapping("/count")
    public ResponseEntity<BaseResponse<CommentCountResponseDto>> countComments(
        @PathVariable Long boardId) {
        CommentCountResponseDto commentCountResponseDto = commentService.countComment(boardId);

        return ResponseEntity.ok(BaseResponse.success("댓글 수 조회에 성공했습니다.", commentCountResponseDto));
    }
}
