package com.example.defectmanagement.issueservice.dto;

import com.example.defectmanagement.issueservice.model.enums.Priority;
import com.example.defectmanagement.issueservice.model.enums.Status;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.Instant;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IssueDTO {
    private Long id;

    @NotBlank(message = "Issue key is required")
    @Size(min = 2, max = 100, message = "Issue key must be between 2 and 100 characters")
    private String key;

    @NotNull(message = "Project ID is required")
    @Min(value = 1, message = "Project ID must be greater than 0")
    private Long projectId;

    @NotBlank(message = "Summary is required")
    @Size(min = 3, max = 200, message = "Summary must be between 3 and 200 characters")
    private String summary;

    @Size(max = 4000, message = "Description must not exceed 4000 characters")
    private String description;

    @NotNull(message = "Issue Type ID is required")
    @Min(value = 1, message = "Issue Type ID must be greater than 0")
    private Long issueTypeId;

    private String issueTypeName; // For display purposes

    @Min(value = 1, message = "Assignee ID must be greater than 0")
    private Long assigneeId; // Can be null for unassigned

    private String assigneeName; // For display purposes

    @NotNull(message = "Reporter ID is required")
    @Min(value = 1, message = "Reporter ID must be greater than 0")
    private Long reporterId;

    private String reporterName; // For display purposes

    @NotNull(message = "Priority is required")
    private Priority priority;

    @NotNull(message = "Status is required")
    private Status status;

    private Instant createdDate;
    private Instant updatedDate;

    private List<Long> labelIds; // For associating labels with the issue
}