package com.example.defectmanagement.issueservice.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "issue_types")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IssueType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String name; // e.g., BUG, TASK, STORY, EPIC

    @Column(length = 200)
    private String description;
}