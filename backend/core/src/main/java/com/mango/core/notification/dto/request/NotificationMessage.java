package com.mango.core.notification.dto.request;

import com.mango.core.notification.dto.response.NotificationPayload;
import com.mango.core.notification.entity.NotificationCode;
import java.util.Map;

public record NotificationMessage (
    Long receiverId,
    NotificationCode type,
    NotificationPayload payload
){

}
