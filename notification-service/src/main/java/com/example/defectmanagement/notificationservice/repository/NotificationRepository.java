package com.example.defectmanagement.notificationservice.repository;

import com.example.defectmanagement.notificationservice.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByRecipientId(Long recipientId);

    List<Notification> findByRecipientIdAndIsReadFalse(Long recipientId);

    @org.springframework.data.jpa.repository.Modifying
    @Query("UPDATE Notification n SET n.is_read = true WHERE n.id = :id")
    void markAsRead(@Param("id") Long id);

    @org.springframework.data.jpa.repository.Modifying
    @Query("UPDATE Notification n SET n.deleted = true WHERE n.id = :id")
    void delete(@Param("id") Long id);
}