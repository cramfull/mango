package com.mango.core.notification.support;

import com.mango.core.board.entity.Board;
import com.mango.core.notification.dto.response.NotificationPayload;
import com.mango.core.user.entity.User;
import org.springframework.stereotype.Component;

@Component
public class NotificationResolverHelper {
    public boolean isSelfNotification(Long senderId, Long receiverId) {
        return senderId != null && senderId.equals(receiverId);
    }

    public NotificationPayload createCommentPayload(User sender, Board board, Long commentId) {
        return NotificationPayload.builder()
            .boardId(board.getId())
            .boardTitle(board.getTitle())
            .commentId(commentId)
            .senderId(sender.getId())
            .senderNickName(sender.getNickname())
            .build();
    }

    public NotificationPayload createCommentLikePayload(User sender, Long boardId, Long commentId) {
        return NotificationPayload.builder()
            .boardId(boardId)
            .senderId(sender.getId())
            .senderNickName(sender.getNickname())
            .commentId(commentId)
            .build();
    }
}
