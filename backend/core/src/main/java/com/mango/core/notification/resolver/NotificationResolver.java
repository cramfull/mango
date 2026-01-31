package com.mango.core.notification.resolver;

import com.mango.core.notification.entity.NotificationCode;
import com.mango.core.notification.support.NotificationCommand;

public interface NotificationResolver {
    boolean supports(NotificationCode type);

    NotificationCommand resolve(Object result, Object[] args);
}
