package com.example.defectmanagement.issueservice.dto;

import lombok.*;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IssueCommentDTO {
    private Long id;
    private Long issueId;
    private Long authorId;
    private String authorName; // For display purposes
    private String body;
    private Instant createdDate;
    private Instant updatedDate;
}