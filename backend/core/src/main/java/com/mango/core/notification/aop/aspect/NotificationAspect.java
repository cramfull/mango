package com.mango.core.notification.aop.aspect;

import com.mango.core.notification.dto.response.NotificationResponseDto;
import com.mango.core.notification.resolver.NotificationResolverComposite;
import com.mango.core.notification.support.NotificationCommand;
import com.mango.core.notification.support.NotificationInfo;
import com.mango.core.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.stereotype.Component;

@Slf4j
@Aspect
@Component
@RequiredArgsConstructor
public class NotificationAspect {

    private final NotificationResolverComposite notificationResolverComposite;
    private final NotificationService notificationService;

    @Around("@annotation(notify)")
    public Object notifyAround(ProceedingJoinPoint proceedingJoinPoint, Notify notify) throws Throwable {
        Object result = proceedingJoinPoint.proceed();

        if (!(result instanceof NotificationInfo)) {
            return result;
        }

        try {
            NotificationCommand notificationCommand = notificationResolverComposite.resolve(
                notify.type(), result, proceedingJoinPoint.getArgs());

            if (notificationCommand != null && notificationCommand.getReceiverId() != null) {
                NotificationResponseDto notificationResponseDto = notificationService.createNotification(
                    notificationCommand.getReceiverId(),
                    notificationCommand.getNotificationCode(),
                    notificationCommand.getPayload(),
                    notificationCommand.getMessage()
                );
                notificationService.sendNotification(notificationCommand.getReceiverId(), notificationResponseDto);
            }

        } catch (Exception e) {
            log.error("Notification AOP CreateAndSend failed", e);
        }
        return result;
    }
}
