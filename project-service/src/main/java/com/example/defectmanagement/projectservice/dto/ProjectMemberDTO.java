package com.example.defectmanagement.projectservice.dto;

import lombok.*;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectMemberDTO {
    private Long id;
    private Long projectId;
    private Long userId;
    private String role;
    private Instant createdDate;
    private Instant updatedDate;
}