-- Issue Service Database Schema
-- Defect Management Platform

-- Issue Types table
CREATE TABLE IF NOT EXISTS issue_types (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255)
);

-- Issues table
CREATE TABLE IF NOT EXISTS issues (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    key VARCHAR(100) NOT NULL UNIQUE,
    project_id BIGINT NOT NULL,
    summary VARCHAR(200) NOT NULL,
    description TEXT,
    issue_type_id BIGINT NOT NULL,
    assignee_id BIGINT,
    reporter_id BIGINT NOT NULL,
    priority VARCHAR(20) NOT NULL COMMENT 'LOWEST, LOW, MEDIUM, HIGH, HIGHEST',
    status VARCHAR(20) NOT NULL COMMENT 'TODO, IN_PROGRESS, IN_REVIEW, DONE',
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Labels table
CREATE TABLE IF NOT EXISTS labels (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    color VARCHAR(7) COMMENT 'Hex color code',
    description VARCHAR(255)
);

-- Issue_Labels table (many-to-many relationship)
CREATE TABLE IF NOT EXISTS issue_labels (
    issue_id BIGINT NOT NULL,
    label_id BIGINT NOT NULL,
    PRIMARY KEY (issue_id, label_id),
    FOREIGN KEY (issue_id) REFERENCES issues(id) ON DELETE CASCADE,
    FOREIGN KEY (label_id) REFERENCES labels(id) ON DELETE CASCADE
);

-- Issue Comments table
CREATE TABLE IF NOT EXISTS issue_comments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    issue_id BIGINT NOT NULL,
    author_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Issue Attachments table
CREATE TABLE IF NOT EXISTS issue_attachments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    issue_id BIGINT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    uploaded_by BIGINT NOT NULL,
    uploaded_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Workflows table
CREATE TABLE IF NOT EXISTS workflows (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    is_default BOOLEAN DEFAULT FALSE
);

-- Workflow Transitions table
CREATE TABLE IF NOT EXISTS workflow_transitions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    workflow_id BIGINT NOT NULL,
    from_status VARCHAR(20) NOT NULL,
    to_status VARCHAR(20) NOT NULL,
    transition_name VARCHAR(50) NOT NULL,
    condition TEXT COMMENT 'Optional condition expression (e.g., JQL)'
);

-- Insert default issue types
INSERT IGNORE INTO issue_types (name, description) VALUES
('Bug', 'A problem that impairs or prevents the functions of the product'),
('Task', 'A piece of work that needs to be done'),
('Story', 'A feature request from the perspective of an end user'),
('Epic', 'A large body of work that can be broken down into smaller tasks');

-- Insert default labels
INSERT IGNORE INTO labels (name, color, description) VALUES
('bug', '#FF0000', 'Indicates an unexpected problem or fault'),
('feature', '#008000', 'Indicates a new feature request'),
('documentation', '#0000FF', 'Indicates documentation improvements'),
('question', '#FFA500', 'Indicates a question regarding the code or functionality');

-- Insert default workflow (simple TODO -> IN_PROGRESS -> DONE)
INSERT IGNORE INTO workflows (name, description, is_default) VALUES
('Default Workflow', 'Simple workflow: TODO -> IN_PROGRESS -> DONE', TRUE);

-- Get the ID of the default workflow for inserting transitions
SET @default_workflow_id = (SELECT id FROM workflows WHERE is_default = TRUE LIMIT 1);

-- Insert default workflow transitions
INSERT IGNORE INTO workflow_transitions (workflow_id, from_status, to_status, transition_name, condition) VALUES
(@default_workflow_id, 'TODO', 'IN_PROGRESS', 'Start Progress', NULL),
(@default_workflow_id, 'IN_PROGRESS', 'TODO', 'Reopen', NULL),
(@default_workflow_id, 'IN_PROGRESS', 'DONE', 'Resolve Issue', NULL),
(@default_workflow_id, 'DONE', 'IN_PROGRESS', 'Reopen', NULL);

-- Create indexes for better performance
CREATE INDEX idx_issues_key ON issues(key);
CREATE INDEX idx_issues_project_id ON issues(project_id);
CREATE INDEX idx_issues_assignee_id ON issues(assignee_id);
CREATE INDEX idx_issues_reporter_id ON issues(reporter_id);
CREATE INDEX idx_issues_status ON issues(status);
CREATE INDEX idx_issues_priority ON issues(priority);
CREATE INDEX idx_issues_issue_type_id ON issues(issue_type_id);
CREATE INDEX idx_labels_name ON labels(name);
CREATE INDEX idx_issue_comments_issue_id ON issue_comments(issue_id);
CREATE INDEX idx_issue_attachments_issue_id ON issue_attachments(issue_id);
CREATE INDEX idx_workflows_is_default ON workflows(is_default);
CREATE INDEX idx_workflow_transitions_workflow_id ON workflow_transitions(workflow_id);