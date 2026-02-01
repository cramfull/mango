package com.mango.core.notification.controller;

import com.mango.core.common.dto.BaseResponse;
import com.mango.core.common.dto.ListResponseDto;
import com.mango.core.notification.dto.request.NotificationRequestDto;
import com.mango.core.notification.dto.response.NotificationCountResponseDto;
import com.mango.core.notification.dto.response.NotificationResponseDto;
import com.mango.core.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;


@Slf4j
@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping(value = "/subscribe", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter subscribe(@RequestHeader("X-USER-ID") Long userId) {
        log.info(String.valueOf(userId));
        return notificationService.subscribe(userId);
    }

    @GetMapping
    public ResponseEntity<BaseResponse<ListResponseDto<NotificationResponseDto>>> getAllNotifications(
        @RequestHeader("X-USER-ID") Long userId
    ) {
        ListResponseDto<NotificationResponseDto> notificationListResponseDto = notificationService.getAllUsersNotifications(
            userId);
        return ResponseEntity.ok(
            BaseResponse.success("알림 리스트 조회 성공", notificationListResponseDto)
        );
    }

    @GetMapping("/counts")
    public ResponseEntity<BaseResponse<NotificationCountResponseDto>> getNotificationCount(
        @RequestHeader("X-USER-ID") Long userId
    ) {
        NotificationCountResponseDto notificationCountResponseDto = notificationService.getUnreadNotificationCount(
            userId);

        return ResponseEntity.ok(
            BaseResponse.success("알림 개수 조회 성공", notificationCountResponseDto)
        );
    }

    @DeleteMapping
    public ResponseEntity<BaseResponse<Void>> deleteNotifications(
        @RequestHeader("X-USER-ID") Long userId,
        @RequestBody NotificationRequestDto notificationDeleteRequestDto
    ) {
        notificationService.deleteNotifications(userId, notificationDeleteRequestDto);
        return ResponseEntity.ok(
            BaseResponse.success("알림 삭제 성공")
        );
    }

    @PatchMapping
    public ResponseEntity<BaseResponse<Void>> markAsReadNotification(
        @RequestHeader("X-USER-ID") Long userId,
        @RequestBody NotificationRequestDto notificationDeleteRequestDto
    ) {
        notificationService.readNotifications(userId, notificationDeleteRequestDto);
        return ResponseEntity.ok(
            BaseResponse.success("알림 읽음 처리 성공")
        );
    }
}
