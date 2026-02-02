package com.mango.core.notification.repository;

import com.mango.core.notification.entity.Notification;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    @Query("SELECT n FROM Notification n JOIN FETCH n.notificationType WHERE n.receiver.id = :userId ORDER BY n.createdAt DESC")
    List<Notification> findAllByReceiverIdWithTypeNameOrderByCreatedAtDesc(@Param("userId") Long userId);

    Long countByReceiverIdAndIsReadFalse(Long userId);

    @Modifying
    @Query("""
            delete from Notification a
            where a.id in :ids
              and a.receiver.id = :userId
        """)
    void deleteAllByIdsAndUserId(Long userId, List<Long> ids);
}
