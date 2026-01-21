package com.mango.core.comment.controller;

import com.mango.core.comment.dto.request.CreateCommentRequestDto;
import com.mango.core.comment.dto.request.UpdateCommentRequestDto;
import com.mango.core.comment.dto.response.CreateCommentResponseDto;
import com.mango.core.comment.dto.response.UpdateCommentResponseDto;
import com.mango.core.comment.repository.CommentRepository;
import com.mango.core.comment.service.CommentService;
import com.mango.core.common.dto.BaseResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// TODO. 추후 권한 처리
@RestController
@RequestMapping("/api/v1/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @PostMapping
    public ResponseEntity<BaseResponse<CreateCommentResponseDto>> writeComment(
        @RequestBody @Valid CreateCommentRequestDto createCommentRequestDto) {

        CreateCommentResponseDto createCommentResponseDto = commentService.saveComment(
            createCommentRequestDto, 1L);

        return ResponseEntity.ok(BaseResponse.success("댓글 등록에 성공했습니다.", createCommentResponseDto));
    }

    @PatchMapping("/{commentId}")
    public ResponseEntity<BaseResponse<UpdateCommentResponseDto>> updateComment(
        @PathVariable Long commentId,
        @RequestBody @Valid UpdateCommentRequestDto updateCommentRequestDto) {

        UpdateCommentResponseDto updateCommentResponseDto = commentService.updateComment(commentId,
            updateCommentRequestDto, 1L);

        return ResponseEntity.ok(BaseResponse.success("댓글 수정에 성공했습니다.", updateCommentResponseDto));
    }

    @DeleteMapping("/{commentId}")
    public ResponseEntity<BaseResponse<Void>> deleteComment(@PathVariable Long commentId) {

        commentService.deleteComment(commentId, 1L);

        return ResponseEntity.ok(BaseResponse.success("댓글 삭제에 성공했습니다."));
    }
}
