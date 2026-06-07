-- Auth Service Schema
-- Create roles table
CREATE TABLE IF NOT EXISTS roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(500),
    created_by VARCHAR(50) NOT NULL,
    created_date TIMESTAMP NOT NULL,
    updated_by VARCHAR(50),
    updated_date TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0,
    deleted BOOLEAN NOT NULL DEFAULT FALSE
);

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_by VARCHAR(50) NOT NULL,
    created_date TIMESTAMP NOT NULL,
    updated_by VARCHAR(50),
    updated_date TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0,
    deleted BOOLEAN NOT NULL DEFAULT FALSE
);

-- Create user_roles junction table
CREATE TABLE IF NOT EXISTS user_roles (
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
);

-- Insert default roles
INSERT IGNORE INTO roles (id, name, description, created_by, created_date) VALUES
(1, 'ADMIN', 'System administrator with full access', 'system', NOW()),
(2, 'PROJECT_MANAGER', 'Can manage projects and issues', 'system', NOW()),
(3, 'DEVELOPER', 'Can work on assigned issues', 'system', NOW()),
(4, 'TESTER', 'Can test and verify issues', 'system', NOW()),
(5, 'VIEWER', 'Read-only access to projects and issues', 'system', NOW());

-- Create indexes for better query performance
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_roles_name ON roles(name);
CREATE INDEX idx_users_deleted ON users(deleted);
CREATE INDEX idx_roles_deleted ON roles(deleted);