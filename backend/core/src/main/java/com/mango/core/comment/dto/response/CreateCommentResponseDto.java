package com.mango.core.comment.dto.response;

import com.mango.core.notification.support.NotificationInfo;

public record CreateCommentResponseDto (
    Long commentId
) implements NotificationInfo{

}
