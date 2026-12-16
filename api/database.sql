-- ============================================================
-- TaskFlow Database Schema & Sample Data (MySQL / MariaDB)
-- Import this file in phpMyAdmin or MySQL CLI
-- ============================================================

-- 1. Create Database
CREATE DATABASE IF NOT EXISTS `taskflow_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `taskflow_db`;

-- ============================================================
-- 1b. Roles Table (Normalized RBAC Roles)
-- ============================================================
CREATE TABLE IF NOT EXISTS `roles` (
  `id` TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(30) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_roles_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 2. Users Table (Sign Up, Sign In, Admin User Management)
-- ============================================================
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role_id` TINYINT UNSIGNED NOT NULL DEFAULT 2,
  `token_version` INT UNSIGNED NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_role_id` (`role_id`),
  CONSTRAINT `fk_users_role`
    FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 2b. Refresh Tokens Table (JWT Refresh & Logout Revocation)
-- ============================================================
CREATE TABLE IF NOT EXISTS `refresh_tokens` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `token_hash` VARCHAR(64) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `revoked` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_refresh_token_hash` (`token_hash`),
  KEY `idx_refresh_user_id` (`user_id`),
  CONSTRAINT `fk_refresh_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 2c. Password Resets Table (Bonus: Password Reset Flow)
-- ============================================================
CREATE TABLE IF NOT EXISTS `password_resets` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `token_hash` VARCHAR(64) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `used` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_reset_token_hash` (`token_hash`),
  KEY `idx_reset_user_id` (`user_id`),
  CONSTRAINT `fk_reset_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 2d. Audit Logs Table (Bonus: Admin Action Audit Trail)
-- ============================================================
CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `admin_id` INT UNSIGNED NOT NULL,
  `action` VARCHAR(50) NOT NULL,
  `target_type` VARCHAR(30) NOT NULL,
  `target_id` INT UNSIGNED NULL,
  `details` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_audit_admin_id` (`admin_id`),
  CONSTRAINT `fk_audit_admin`
    FOREIGN KEY (`admin_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 3. Tasks Table (Dashboard, Add/Edit/Delete Task, Status Filter)
-- ============================================================
CREATE TABLE IF NOT EXISTS `tasks` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(200) NOT NULL,
  `description` TEXT NULL,
  `priority` ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium',
  `status` ENUM('To Do', 'In Progress', 'Completed') NOT NULL DEFAULT 'To Do',
  `due_date` DATE NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tasks_user_status` (`user_id`, `status`),
  KEY `idx_tasks_status` (`status`),
  CONSTRAINT `fk_tasks_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 4. Sample Seed Data
-- Default password for all sample users: password
-- ============================================================
INSERT INTO `roles` (`id`, `name`) VALUES
  (1, 'Admin'),
  (2, 'User');

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role_id`) VALUES
  (1, 'Siddhi Gujar', 'siddhi@taskflow.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1),
  (2, 'Aarav Patel',  'aarav@taskflow.com',  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 2),
  (3, 'Priya Sharma', 'priya@taskflow.com',  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 2),
  (4, 'Rohan Verma',  'rohan@taskflow.com',  '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 2),
  (5, 'Neha Kulkarni','neha@taskflow.com',   '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 2);

INSERT INTO `tasks` (`id`, `title`, `description`, `priority`, `status`, `due_date`, `user_id`) VALUES
  (1, 'Design Auth Pages', 'Responsive Sign In & Sign Up UI',     'High',   'Completed',   '2026-12-18', 1),
  (2, 'Setup Database',    'Create users and tasks tables',       'Medium', 'In Progress', '2026-12-20', 2),
  (3, 'Write Unit Tests',  'Test form validation cases',          'Low',    'To Do',       '2026-12-22', 3),
  (4, 'Review Sprint',     'Check weekly team progress',          'High',   'To Do',       '2026-12-25', 1),
  (5, 'Task Filter UI',    'Search and status filter bar',        'Medium', 'Completed',   '2026-12-26', 4),
  (6, 'Mobile QA Check',   'Verify sidebar and table on mobile',  'Medium', 'To Do',       '2026-12-28', 5);

-- ============================================================
-- 5. Simple Reference Queries for the App
-- ============================================================

-- [Auth] Sign Up (role defaults to 'User'):
-- INSERT INTO users (name, email, password, role_id)
-- SELECT ?, ?, ?, id FROM roles WHERE name = 'User';

-- [Auth] Sign In (get user + role by email, verify password in PHP):
-- SELECT u.id, u.name, u.email, u.password, u.token_version, r.name AS role
-- FROM users u
-- INNER JOIN roles r ON u.role_id = r.id
-- WHERE u.email = ?
-- LIMIT 1;

-- [Tasks] Get all tasks with owner name (Admin):
-- SELECT t.id, t.title, t.description, t.priority, t.status, t.due_date, t.user_id, u.name AS owner
-- FROM tasks t
-- JOIN users u ON t.user_id = u.id
-- ORDER BY t.id DESC;

-- [Tasks] Get only my tasks (User / My Tasks):
-- SELECT id, title, description, priority, status, due_date, user_id
-- FROM tasks
-- WHERE user_id = ?
-- ORDER BY id DESC;

-- [Tasks] Summary counts for Dashboard cards:
-- SELECT
--   COUNT(*) AS total_tasks,
--   SUM(status = 'To Do') AS todo_count,
--   SUM(status = 'In Progress') AS in_progress_count,
--   SUM(status = 'Completed') AS completed_count
-- FROM tasks
-- WHERE user_id = ?; -- omit WHERE clause for Admin 'All Tasks'

-- [Tasks] Add a new task:
-- INSERT INTO tasks (title, description, priority, status, due_date, user_id)
-- VALUES (?, ?, ?, ?, ?, ?);

-- [Tasks] Update a task:
-- UPDATE tasks
-- SET title = ?, description = ?, priority = ?, status = ?, due_date = ?, user_id = ?
-- WHERE id = ?;

-- [Tasks] Quick status change:
-- UPDATE tasks SET status = ? WHERE id = ?;

-- [Tasks] Delete a task:
-- DELETE FROM tasks WHERE id = ?;

-- [Users - Admin] List all users with role and total/completed task counts (optimized):
-- SELECT
--   u.id, u.name, u.email, r.name AS role,
--   COALESCE(tc.total_tasks, 0) AS total_tasks,
--   COALESCE(tc.completed_tasks, 0) AS completed_tasks
-- FROM users u
-- INNER JOIN roles r ON u.role_id = r.id
-- LEFT JOIN (
--   SELECT
--     user_id,
--     COUNT(*) AS total_tasks,
--     SUM(status = 'Completed') AS completed_tasks
--   FROM tasks
--   GROUP BY user_id
-- ) tc ON u.id = tc.user_id
-- ORDER BY u.id ASC;

-- [Users - Admin] Edit user:
-- UPDATE users SET name = ?, email = ?, role_id = ? WHERE id = ?;

-- [Users - Admin] Delete user:
-- DELETE FROM users WHERE id = ?;
