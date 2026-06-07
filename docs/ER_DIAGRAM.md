# Database ER Diagram for Defect Management Platform

This document describes the Entity-Relationship (ER) diagram for the Defect Management Platform database schema. The schema is designed to support all microservices in the platform.

## Overview

The database consists of tables for:
- Authentication and authorization (users, roles)
- Project management (projects, project members)
- Issue tracking (issues, issue types, labels, comments, attachments, workflows)
- Notifications
- Audit trails

## Mermaid ER Diagram

```mermaid
erDiagram
    %% AUTH SERVICE TABLES
    users {
        bigint id PK
        varchar(50) username UK
        varchar(255) password
        varchar(255) email UK
        varchar(50) first_name
        varchar(50) last_name
        boolean enabled
        timestamp created_date
        timestamp updated_date
    }

    roles {
        bigint id PK
        varchar(50) name UK
        varchar(255) description
    }

    user_roles {
        bigint user_id PK,FK
        bigint role_id PK,FK
    }

    %% PROJECT SERVICE TABLES
    projects {
        bigint id PK
        varchar(20) key UK
        varchar(200) name
        varchar(1000) description
        bigint lead_id FK
        timestamp created_date
        timestamp updated_date
    }

    project_members {
        bigint project_id PK,FK
        bigint user_id PK,FK
        varchar(20) role  -- 'OWNER', 'ADMIN', 'MEMBER'
        timestamp joined_date
    }

    %% ISSUE SERVICE TABLES
    issue_types {
        bigint id PK
        varchar(50) name UK
        varchar(255) description
    }

    issues {
        bigint id PK
        varchar(100) key UK
        bigint project_id FK
        varchar(200) summary
        text description
        bigint issue_type_id FK
        bigint assignee_id FK
        bigint reporter_id FK
        varchar(20) priority  -- 'LOWEST', 'LOW', 'MEDIUM', 'HIGH', 'HIGHEST'
        varchar(20) status    -- 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'
        timestamp created_date
        timestamp updated_date
    }

    labels {
        bigint id PK
        varchar(50) name UK
        varchar(7) color  -- Hex color code
        varchar(255) description
    }

    issue_labels {
        bigint issue_id PK,FK
        bigint label_id PK,FK
    }

    issue_comments {
        bigint id PK
        bigint issue_id FK
        bigint author_id FK
        text content
        timestamp created_date
        timestamp updated_date
    }

    issue_attachments {
        bigint id PK
        bigint issue_id FK
        varchar(255) file_name
        varchar(500) file_url
        bigint uploaded_by FK
        timestamp uploaded_date
    }

    workflows {
        bigint id PK
        varchar(100) name
        varchar(255) description
        boolean is_default
    }

    workflow_transitions {
        bigint id PK
        bigint workflow_id FK
        varchar(20) from_status
        varchar(20) to_status
        varchar(50) transition_name
        text condition  -- Optional condition expression
    }

    %% NOTIFICATION SERVICE TABLES
    notifications {
        bigint id PK
        bigint recipient_id FK
        bigint sender_id FK
        varchar(50) type
        varchar(255) title
        text message
        varchar(50) entity_type
        bigint entity_id
        boolean is_read
        timestamp read_date
        timestamp created_date
        timestamp updated_date
    }

    %% RELATIONSHIPS
    users ||..|| user_roles : ""
    roles ||..|| user_roles : ""

    users ||..|| project_members : ""
    projects ||..|| project_members : ""

    projects ||..|| issues : ""
    issue_types ||..|| issues : ""
    users ||..|| issues : "assignee"
    users ||..|| issues : "reporter"

    issues ||..|| issue_labels : ""
    labels ||..|| issue_labels : ""

    issues ||..|| issue_comments : ""
    users ||..|| issue_comments : ""

    issues ||..|| issue_attachments : ""
    users ||..|| issue_attachments : ""

    workflows ||..|| workflow_transitions : ""

    users ||..|| notifications : "recipient"
    users ||..|| notifications : "sender"
```

## Table Descriptions

### Authentication & Authorization
- **users**: Stores user account information
- **roles**: Defines user roles (e.g., ADMIN, USER, MANAGER)
- **user_roles**: Many-to-many relationship between users and roles

### Project Management
- **projects**: Contains project information (key, name, description)
- **project_members**: Tracks which users belong to which projects and their role

### Issue Tracking
- **issue_types**: Defines types of issues (Bug, Task, Story, etc.)
- **issues**: Main issue table with all issue details
- **labels**: Tags that can be applied to issues for categorization
- **issue_labels**: Many-to-many relationship between issues and labels
- **issue_comments**: Comments on issues
- **issue_attachments**: Files attached to issues
- **workflows**: Defines workflows for issue status transitions
- **workflow_transitions**: Defines allowed transitions between statuses in a workflow

### Notifications
- **notifications**: Stores notifications sent to users

## Indexes (Recommended)

For performance, the following indexes should be created:
- Primary keys on all ID columns
- Foreign key indexes on all FK columns
- Unique indexes on UK (Unique Key) columns
- Composite indexes for common query patterns:
  - issues(project_id, status)
  - issues(assignee_id, status)
  - issue_comments(issue_id, created_date)
  - notifications(recipient_id, is_read, created_date)

## Notes

1. All tables include `created_date` and `updated_date` columns for audit tracking
2. String lengths are chosen based on typical usage patterns
3. Status and priority fields use enumerated values (could also be implemented as lookup tables)
4. Entity relationship design follows normalization principles to reduce data redundancy
5. The schema supports soft deletes if needed (add `deleted_date` column to tables)

This ER diagram represents the complete database schema for the Defect Management Platform, designed to support all microservices functionality.