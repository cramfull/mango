package com.mango.core.comment.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateCommentRequestDto(
    @NotNull(message = "게시글 id는 필수입니다.")
    Long boardId,
    Long parentId,

    @NotBlank(message = "댓글 내용은 필수입니다.")
    @Size(max = 200, message = "댓글은 200자 이내로 작성해주세요.")
    String content
) {

}
