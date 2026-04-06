package com.mango.core.notification.dto.response;

public record NotificationCountResponseDto (
    Long notificationCount
){
    public static NotificationCountResponseDto from(Long count) {
        return new NotificationCountResponseDto(count);
    }
}
