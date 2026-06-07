package com.example.defectmanagement.notificationservice.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EmailDTO {
    private String recipientEmail;
    private String subject;
    private String body;
}