-- Project Service Schema
-- Projects table
CREATE TABLE IF NOT EXISTS projects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    key VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    lead_id BIGINT, -- Reference to user service (we don't have foreign key constraint here because it's in another service, but we note it)
    created_by VARCHAR(50) NOT NULL,
    created_date TIMESTAMP NOT NULL,
    updated_by VARCHAR(50),
    updated_date TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0,
    deleted BOOLEAN NOT NULL DEFAULT FALSE
);

-- Project members table (to manage many-to-many between users and projects with role in project)
CREATE TABLE IF NOT EXISTS project_members (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    role VARCHAR(50) NOT NULL, -- e.g., ADMIN, MEMBER, VIEWER (within project context)
    created_by VARCHAR(50) NOT NULL,
    created_date TIMESTAMP NOT NULL,
    updated_by VARCHAR(50),
    updated_date TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0,
    deleted BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE KEY uk_project_user (project_id, user_id)
);

-- Create indexes
CREATE INDEX idx_projects_key ON projects(key);
CREATE INDEX idx_projects_lead_id ON projects(lead_id);
CREATE INDEX idx_projects_deleted ON projects(deleted);
CREATE INDEX idx_project_members_project_id ON project_members(project_id);
CREATE INDEX idx_project_members_user_id ON project_members(user_id);
CREATE INDEX idx_project_members_deleted ON project_members(deleted);