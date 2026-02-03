package com.mango.core.notification.resolver.impl;

import com.mango.core.board.entity.Board;
import com.mango.core.board.repository.BoardRepository;
import com.mango.core.comment.dto.request.CreateCommentRequestDto;
import com.mango.core.comment.dto.response.CreateCommentResponseDto;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import com.mango.core.notification.dto.response.NotificationPayload;
import com.mango.core.notification.entity.NotificationCode;
import com.mango.core.notification.support.NotificationCommand;
import com.mango.core.notification.resolver.NotificationResolver;
import com.mango.core.notification.support.NotificationResolverHelper;
import com.mango.core.user.entity.User;
import com.mango.core.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CommentNotificationResolver implements NotificationResolver {

    private final NotificationResolverHelper notificationResolverHelper;
    private final BoardRepository boardRepository;
    private final UserRepository userRepository;

    @Override
    public boolean supports(NotificationCode type) {
        return type == NotificationCode.COMMENT_NEW;
    }

    @Override
    public NotificationCommand resolve(Object result, Object[] args) {
        // 새로 작성된 댓글
        Long newCommentId = ((CreateCommentResponseDto) result).commentId();
        CreateCommentRequestDto commentRequestDto = (CreateCommentRequestDto) args[0];
        // 댓글 작성자
        Long senderId = (Long) args[1];
        User sender = userRepository.findById(senderId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
        // 작성된 게사판
        Board board = boardRepository.findById(commentRequestDto.boardId())
            .orElseThrow(() -> new CustomException(ErrorCode.BOARD_NOT_FOUND));

        // 알림 수신자
        Long receiverId = board.getUser().getId();
        if (notificationResolverHelper.isSelfNotification(sender.getId(), receiverId)) {
            return null;
        }

        NotificationCode type = (commentRequestDto.parentId() == null) ?
            NotificationCode.COMMENT_NEW : NotificationCode.COMMENT_NESTED;
        NotificationPayload payload = notificationResolverHelper.createCommentPayload(sender, board, newCommentId);

        return NotificationCommand.builder()
            .receiverId(receiverId)
            .notificationCode(type)
            .payload(payload)
            .message(type.getMessage())
            .build();
    }
}
