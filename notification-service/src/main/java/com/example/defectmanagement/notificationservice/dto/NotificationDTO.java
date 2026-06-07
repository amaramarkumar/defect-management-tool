package com.example.defectmanagement.notificationservice.dto;

import jakarta.validation.constraints.*;

import lombok.*;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationDTO {
    private Long id;

    @NotNull(message = "Recipient ID is required")
    @Min(value = 1, message = "Recipient ID must be greater than 0")
    private Long recipientId;

    private Long senderId;

    @NotBlank(message = "Notification type is required")
    @Size(min = 1, max = 50, message = "Notification type must be between 1 and 50 characters")
    private String type;

    @NotBlank(message = "Title is required")
    @Size(min = 1, max = 255, message = "Title must be between 1 and 255 characters")
    private String title;

    @NotBlank(message = "Message is required")
    private String message;

    @Size(max = 50, message = "Entity type must not exceed 50 characters")
    private String entityType;

    private Long entityId;

    private boolean isRead;
    private Instant readDate;
    private Instant createdDate;
    private Instant updatedDate;
}