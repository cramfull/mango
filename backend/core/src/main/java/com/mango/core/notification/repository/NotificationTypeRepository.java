package com.mango.core.notification.repository;

import com.mango.core.notification.entity.NotificationType;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationTypeRepository extends JpaRepository<NotificationType, Long> {

    NotificationType findByName(String name);
}
