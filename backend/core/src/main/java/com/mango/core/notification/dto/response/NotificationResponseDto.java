package com.mango.core.notification.dto.response;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class NotificationResponseDto {

    private Long id;
    private String type;
    private NotificationPayload payload;
    private String message;
    private Boolean isRead;
    private String createdAt;


}