package com.example.defectmanagement.projectservice.dto;

import jakarta.validation.constraints.*;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectDTO {
    private Long id;

    @NotBlank(message = "Project key is required")
    @Size(min = 2, max = 20, message = "Project key must be between 2 and 20 characters")
    private String key;

    @NotBlank(message = "Project name is required")
    @Size(min = 2, max = 200, message = "Project name must be between 2 and 200 characters")
    private String name;

    @Size(max = 1000, message = "Description must not exceed 1000 characters")
    private String description;

    @NotNull(message = "Lead ID is required")
    @Min(value = 1, message = "Lead ID must be greater than 0")
    private Long leadId;

    private Instant createdDate;
    private Instant updatedDate;
}