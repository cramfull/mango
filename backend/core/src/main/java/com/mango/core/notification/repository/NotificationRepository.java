package com.mango.core.notification.repository;

import com.mango.core.notification.entity.Notification;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findAllByReceiverIdOrderByCreatedAtDesc(Long userId);

    Long countByReceiverIdAndIsReadFalse(Long userId);

    @Modifying
    @Query("""
            delete from Notification a
            where a.id in :ids
              and a.receiver.id = :userId
        """)
    void deleteAllByIdsAndUserId(Long userId, List<Long> ids);
}
