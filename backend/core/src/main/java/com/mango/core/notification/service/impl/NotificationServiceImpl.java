package com.mango.core.notification.service.impl;

import com.mango.core.common.dto.ListResponseDto;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import com.mango.core.notification.dto.request.NotificationRequestDto;
import com.mango.core.notification.dto.response.NotificationCountResponseDto;
import com.mango.core.notification.dto.response.NotificationPayload;
import com.mango.core.notification.dto.response.NotificationResponseDto;
import com.mango.core.notification.entity.Notification;
import com.mango.core.notification.entity.NotificationType;
import com.mango.core.notification.repository.NotificationRepository;
import com.mango.core.notification.repository.NotificationTypeRepository;
import com.mango.core.notification.repository.SseEmitterRepository;
import com.mango.core.notification.service.NotificationService;
import com.mango.core.notification.entity.NotificationCode;
import com.mango.core.user.entity.User;
import com.mango.core.user.repository.UserRepository;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class NotificationServiceImpl implements NotificationService {

    private static final Long DEFAULT_TIMEOUT = 60L * 1000 * 60; // 1시간

    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final NotificationTypeRepository notificationTypeRepository;
    private final SseEmitterRepository sseEmitterRepository;


    @Override
    public SseEmitter subscribe(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        SseEmitter emitter = sseEmitterRepository.save(userId, new SseEmitter(DEFAULT_TIMEOUT));

        emitter.onCompletion(() -> sseEmitterRepository.deleteByUserIdAndEmitter(userId, emitter));
        emitter.onTimeout(() -> sseEmitterRepository.deleteByUserIdAndEmitter(userId, emitter));
        emitter.onError((e) -> sseEmitterRepository.deleteByUserIdAndEmitter(userId, emitter));

        sendToEmitter(userId, emitter, "INIT", NotificationResponseDto.create(
            0L, NotificationCode.SYSTEM.name(), null, "SSE IS CONNECTED", false, LocalDateTime.now().toString()
        ));
        log.info("[SSE IS CONNECTED]: userId = {}",userId);
        return emitter;
    }

    @Transactional
    @Override
    public NotificationResponseDto createNotification(Long receiverId, NotificationCode type,
        NotificationPayload payload, String message) {
        User user = userRepository.findById(receiverId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        NotificationType notificationType = notificationTypeRepository.findByName(type.name());

        Notification notification = Notification.builder()
            .receiver(user)
            .notificationType(notificationType)
            .notificationPayload(payload)
            .message(message)
            .isRead(false)
            .build();

        notificationRepository.save(notification);

        return NotificationResponseDto.from(notification);
    }

    @Override
    public void sendNotification(Long userId, NotificationResponseDto notificationResponseDto) {
        List<SseEmitter> usersEmitters = sseEmitterRepository.getEmitterListByUserId(userId);
        if (usersEmitters.isEmpty()) {
            return;
        }
        usersEmitters.forEach(sseEmitter -> {
            try{
                sendToEmitter(userId, sseEmitter, "NOTIFICATION", notificationResponseDto);
                log.info("SSE send success, receiverId = {}, type = {}", userId,
                    notificationResponseDto.type());
            }catch (Exception e){
                log.warn("SSE send failed, removing emitter. userId={}, error={}", userId,
                    e.toString());
                sseEmitterRepository.deleteByUserIdAndEmitter(userId, sseEmitter);
                sseEmitter.complete();
            }
        });
    }

    private void sendToEmitter(Long receiverId, SseEmitter emitter, String eventName,
        NotificationResponseDto data) {
        try {
            emitter.send(
                SseEmitter.event()
                    .id(String.valueOf(data.id()))
                    .name(eventName)
                    .data(data));
        } catch (Exception e) {
            sseEmitterRepository.deleteByUserIdAndEmitter(receiverId, emitter);
            log.warn("SSE send failed, removing emitter. receiverId={}, error={}", receiverId,
                e.toString());
        }
    }

    @Override
    public ListResponseDto<NotificationResponseDto> getAllUsersNotifications(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        List<Notification> myNotifications = notificationRepository.findAllByReceiverIdWithTypeNameOrderByCreatedAtDesc(userId);

        List<NotificationResponseDto> myNotificationResponseDtoList = myNotifications.stream()
            .map(NotificationResponseDto::from)
            .toList();

        return ListResponseDto.from(myNotificationResponseDtoList);
    }

    @Override
    public NotificationCountResponseDto getUnreadNotificationCount(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        return NotificationCountResponseDto.from(
            notificationRepository.countByReceiverIdAndIsReadFalse(userId));
    }

    @Transactional
    @Override
    public void deleteNotifications(Long userId, NotificationRequestDto notificationRequestDto) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        notificationRepository.deleteAllByIdsAndUserId(userId,
            notificationRequestDto.notificationIds());
    }
    @Transactional
    @Override
    public void readNotifications(Long userId, NotificationRequestDto notificationRequestDto) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        List<Notification> notificationList = notificationRepository.findAllById(
            notificationRequestDto.notificationIds());
        notificationList.forEach(Notification::markAsRead);
    }
}


