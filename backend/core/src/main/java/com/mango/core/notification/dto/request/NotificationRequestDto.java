package com.mango.core.notification.dto.request;

import java.util.List;

public record NotificationRequestDto(
    List<Long> notificationIds
){
}
