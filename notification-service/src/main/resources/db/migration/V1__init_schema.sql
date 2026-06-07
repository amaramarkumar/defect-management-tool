-- Notification Service Schema
-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recipient_id BIGINT NOT NULL, -- User ID who should receive the notification
    sender_id BIGINT, -- User ID who triggered the notification (can be system)
    type VARCHAR(50) NOT NULL, -- e.g., ISSUE_ASSIGNED, ISSUE_COMMENTED, etc.
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    entity_type VARCHAR(50), -- e.g., ISSUE, PROJECT, COMMENT
    entity_id BIGINT, -- ID of the entity related to the notification
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    read_date TIMESTAMP,
    created_by VARCHAR(50) NOT NULL,
    created_date TIMESTAMP NOT NULL,
    updated_by VARCHAR(50),
    updated_date TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0,
    deleted BOOLEAN NOT NULL DEFAULT FALSE
);

-- Email queue table (for asynchronous email sending)
CREATE TABLE IF NOT EXISTS email_queue (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recipient_email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    is_sent BOOLEAN NOT NULL DEFAULT FALSE,
    sent_date TIMESTAMP,
    attempt_count INT NOT NULL DEFAULT 0,
    last_attempt TIMESTAMP,
    created_by VARCHAR(50) NOT NULL,
    created_date TIMESTAMP NOT NULL,
    updated_by VARCHAR(50),
    updated_date TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0
);

-- Notification preferences table (per user)
CREATE TABLE IF NOT EXISTS notification_preferences (
    user_id BIGINT PRIMARY KEY,
    issue_assigned BOOLEAN NOT NULL DEFAULT TRUE,
    issue_commented BOOLEAN NOT NULL DEFAULT TRUE,
    issue_status_changed BOOLEAN NOT NULL DEFAULT TRUE,
    issue_mentioned BOOLEAN NOT NULL DEFAULT TRUE,
    project_invited BOOLEAN NOT NULL DEFAULT TRUE,
    created_by VARCHAR(50) NOT NULL,
    created_date TIMESTAMP NOT NULL,
    updated_by VARCHAR(50),
    updated_date TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert default notification preferences for existing users
INSERT INTO notification_preferences (user_id, issue_assigned, issue_commented, issue_status_changed, issue_mentioned, project_invited, created_by, created_date)
SELECT id, TRUE, TRUE, TRUE, TRUE, TRUE, 'system', NOW()
FROM users
WHERE NOT EXISTS (SELECT 1 FROM notification_preferences WHERE user_id = users.id);

-- Create indexes
CREATE INDEX idx_notifications_recipient_id ON notifications(recipient_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_entity_type_id ON notifications(entity_type, entity_id);
CREATE INDEX idx_notifications_created_date ON notifications(created_date);
CREATE INDEX idx_notifications_deleted ON notifications(deleted);
CREATE INDEX idx_email_queue_is_sent ON email_queue(is_sent);
CREATE INDEX idx_email_queue_created_date ON email_queue(created_date);
CREATE INDEX idx_notification_preferences_user_id ON notification_preferences(user_id);