-- User Service Schema
-- User table (additional fields compared to auth-service)
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    created_by VARCHAR(50) NOT NULL,
    created_date TIMESTAMP NOT NULL,
    updated_by VARCHAR(50),
    updated_date TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0,
    deleted BOOLEAN NOT NULL DEFAULT FALSE
);

-- User preferences table (JSON field for flexibility)
CREATE TABLE IF NOT EXISTS user_preferences (
    user_id BIGINT PRIMARY KEY,
    theme VARCHAR(20) DEFAULT 'light',
    notification_settings JSON,
    created_by VARCHAR(50) NOT NULL,
    created_date TIMESTAMP NOT NULL,
    updated_by VARCHAR(50),
    updated_date TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert default preferences for existing users (will be updated via service)
INSERT INTO user_preferences (user_id, theme, notification_settings, created_by, created_date)
SELECT id, 'light', '{"email": true, "inApp": true}', 'system', NOW()
FROM users
WHERE NOT EXISTS (SELECT 1 FROM user_preferences WHERE user_id = users.id);

-- Create indexes
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_deleted ON users(deleted);