package com.example.defectmanagement.issueservice.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "issue_labels")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IssueLabel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "issue_id", nullable = false)
    private Long issueId;

    @Column(name = "label_id", nullable = false)
    private Long labelId;

    // We don't need audit fields for this junction table if we don't plan to track when the label was added/removed.
    // But if we do, we can add them. For now, we'll keep it simple.
}