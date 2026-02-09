package com.mango.core.notification.resolver;

import com.mango.core.notification.entity.NotificationCode;
import com.mango.core.notification.support.NotificationCommand;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class NotificationResolverComposite {

    private final List<NotificationResolver> resolvers;

    public NotificationCommand resolve(NotificationCode type, Object result, Object[] args) {
        return resolvers.stream()
            .filter(resolver -> resolver.supports(type))
            .findFirst()
            .map(resolver -> resolver.resolve(result, args))
            .orElseThrow(() -> new IllegalArgumentException("Notification type not support: " + type.name()));
    }

}
