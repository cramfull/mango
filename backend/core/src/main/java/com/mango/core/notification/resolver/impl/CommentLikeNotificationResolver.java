package com.mango.core.notification.resolver.impl;

import com.mango.core.comment.entity.Comment;
import com.mango.core.comment.repository.CommentRepository;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import com.mango.core.notification.dto.response.NotificationPayload;
import com.mango.core.notification.resolver.NotificationResolver;
import com.mango.core.notification.entity.NotificationCode;
import com.mango.core.notification.support.NotificationCommand;
import com.mango.core.notification.support.NotificationResolverHelper;
import com.mango.core.user.entity.User;
import com.mango.core.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CommentLikeNotificationResolver implements NotificationResolver {

    private final UserRepository userRepository;
    private final CommentRepository commentRepository;
    private final NotificationResolverHelper notificationResolverHelper;

    @Override
    public boolean supports(NotificationCode type) {
        return type == NotificationCode.COMMENT_LIKE;
    }

    @Override
    public NotificationCommand resolve(Object result, Object[] args) {
        // commentId, userId
        Long commentId = (Long) args[0];
        Long senderId = (Long) args[1];
        User sender = userRepository.findById(senderId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new CustomException(ErrorCode.COMMENT_NOT_FOUND));

        Long receiverId = comment.getUser().getId();

        if (notificationResolverHelper.isSelfNotification(senderId, receiverId)) {
            return null;
        }

        NotificationPayload payload = notificationResolverHelper.createCommentLikePayload(sender,
            comment.getBoard().getId(), commentId);

        return NotificationCommand.builder()
            .receiverId(receiverId)
            .notificationCode(NotificationCode.COMMENT_LIKE)
            .payload(payload)
            .message(NotificationCode.COMMENT_LIKE.getMessage())
            .build();
    }
}
