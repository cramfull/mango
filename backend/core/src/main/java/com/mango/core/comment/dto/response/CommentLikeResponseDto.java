package com.mango.core.comment.dto.response;

import com.mango.core.notification.support.NotificationInfo;

public record CommentLikeResponseDto (
    Long likesCount
) implements NotificationInfo{

}
