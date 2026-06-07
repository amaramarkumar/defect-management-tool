package com.example.defectmanagement.issueservice.model;

import com.example.defectmanagement.issueservice.model.enums.Priority;
import com.example.defectmanagement.issueservice.model.enums.Status;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "issues",
       indexes = {
           @Index(name = "idx_issue_project_id", columnList = "project_id"),
           @Index(name = "idx_issue_assignee_id", columnList = "assignee_id"),
           @Index(name = "idx_issue_reporter_id", columnList = "reporter_id"),
           @Index(name = "idx_issue_status", columnList = "status"),
           @Index(name = "idx_issue_priority", columnList = "priority"),
           @Index(name = "idx_issue_created_date", columnList = "created_date")
       })
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Issue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String key; // e.g., PROJ-1

    @Column(nullable = false)
    private Long project_id; // Reference to project service

    @Column(nullable = false, length = 200)
    private String summary;

    @Column(length = 4000)
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "issue_type_id", nullable = false)
    private IssueType issueType;

    @Column(nullable = false)
    private Long assignee_id; // Reference to user service

    @Column(nullable = false)
    private Long reporter_id; // Reference to user service

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Priority priority;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Status status;

    // Audit columns
    @CreatedBy
    @Column(name = "created_by", nullable = false, length = 50)
    private String createdBy;

    @CreatedDate
    @Column(name = "created_date", nullable = false, updatable = false)
    private Instant createdDate;

    @LastModifiedBy
    @Column(name = "updated_by", length = 50)
    private String updatedBy;

    @LastModifiedDate
    @Column(name = "updated_date")
    private Instant updatedDate;

    @Version
    @Column(name = "version")
    private Long version;

    @Column(name = "deleted")
    private boolean deleted = false;

    // We can add labels, attachments, etc. as separate entities with join tables.
}