package com.mango.core.comment.repository.query;

import com.mango.core.comment.dto.request.BoardCommentRequestDto;
import com.mango.core.comment.dto.request.CommentReplyRequestDto;
import com.mango.core.comment.dto.response.BoardCommentResponseDto;
import com.mango.core.comment.dto.response.CommentReplyResponseDto;
import java.util.List;

public interface CommentQueryRepository {

    List<BoardCommentResponseDto> findAllByBoardIdWithCursor(Long boardId,
        BoardCommentRequestDto boardCommentRequestDto, Long userId);

    List<CommentReplyResponseDto> findAllByParentIdWithCursor(Long parentId,
        CommentReplyRequestDto commentReplyRequestDto, Long userId);
}
