package com.mango.core.comment.controller;

import com.mango.core.comment.dto.request.CommentReplyRequestDto;
import com.mango.core.comment.dto.request.CreateCommentRequestDto;
import com.mango.core.comment.dto.request.UpdateCommentRequestDto;
import com.mango.core.comment.dto.response.CommentLikeResponseDto;
import com.mango.core.comment.dto.response.CommentReplyResponseDto;
import com.mango.core.comment.dto.response.CreateCommentResponseDto;
import com.mango.core.comment.dto.response.UpdateCommentResponseDto;
import com.mango.core.comment.repository.CommentRepository;
import com.mango.core.comment.service.CommentService;
import com.mango.core.common.dto.BaseResponse;
import com.mango.core.common.dto.CursorPageResponseDto;
import jakarta.validation.Valid;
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

// TODO. 추후 권한 처리
@RestController
@RequestMapping("/api/v1/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @PostMapping
    public ResponseEntity<BaseResponse<CreateCommentResponseDto>> writeComment(
        @RequestBody @Valid CreateCommentRequestDto createCommentRequestDto,
        @RequestHeader("X-USER-ID") Long userId) {

        CreateCommentResponseDto createCommentResponseDto = commentService.saveComment(
            createCommentRequestDto, userId);

        return ResponseEntity.ok(BaseResponse.success("댓글 등록에 성공했습니다.", createCommentResponseDto));
    }

    @PatchMapping("/{commentId}")
    public ResponseEntity<BaseResponse<UpdateCommentResponseDto>> updateComment(
        @PathVariable Long commentId,
        @RequestBody @Valid UpdateCommentRequestDto updateCommentRequestDto,
        @RequestHeader("X-USER-ID") Long userId) {

        UpdateCommentResponseDto updateCommentResponseDto = commentService.updateComment(commentId,
            updateCommentRequestDto, userId);

        return ResponseEntity.ok(BaseResponse.success("댓글 수정에 성공했습니다.", updateCommentResponseDto));
    }

    @DeleteMapping("/{commentId}")
    public ResponseEntity<BaseResponse<Void>> deleteComment(@PathVariable Long commentId,
        @RequestHeader("X-USER-ID") Long userId) {

        commentService.deleteComment(commentId, userId);

        return ResponseEntity.ok(BaseResponse.success("댓글 삭제에 성공했습니다."));
    }

    @PostMapping("/{commentId}/likes")
    public ResponseEntity<BaseResponse<CommentLikeResponseDto>> likeComment(
        @PathVariable Long commentId, @RequestHeader("X-USER-ID") Long userId) {

        CommentLikeResponseDto commentLikeResponseDto = commentService.likeComment(commentId,
            userId);

        return ResponseEntity.ok(
            BaseResponse.success("댓글 좋아요가 성공적으로 반영됐습니다.", commentLikeResponseDto));
    }

    @DeleteMapping("/{commentId}/likes")
    public ResponseEntity<BaseResponse<CommentLikeResponseDto>> deleteLikeComment(
        @PathVariable Long commentId, @RequestHeader("X-USER-ID") Long userId) {

        CommentLikeResponseDto commentLikeResponseDto = commentService.deleteLikeComment(commentId,
            userId);

        return ResponseEntity.ok(BaseResponse.success("댓글 좋아요가 취소됐습니다.", commentLikeResponseDto));

    }

    @GetMapping("/{commentId}/replies")
    public ResponseEntity<BaseResponse<CursorPageResponseDto<CommentReplyResponseDto>>> getReplies(
        @PathVariable Long commentId,
        @ModelAttribute CommentReplyRequestDto commentReplyRequestDto,
        @RequestHeader("X-USER-ID") Long userId) {
        CursorPageResponseDto<CommentReplyResponseDto> cursorPageResponseDto = commentService.getReplies(
            commentId, commentReplyRequestDto, userId);

        return ResponseEntity.ok(BaseResponse.success("답글 목록 조회에 성공했습니다.", cursorPageResponseDto));
    }
}
