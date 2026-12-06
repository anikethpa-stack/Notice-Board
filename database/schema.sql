-- ============================================================================
-- College Notice Board - MySQL Relational Database Schema
-- ============================================================================

CREATE DATABASE IF NOT EXISTS college_notice_board
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE college_notice_board;

-- ----------------------------------------------------------------------------
-- Table 1: admin
-- Stores authorized administrator accounts (no public registration).
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin (
  admin_id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table 2: notices
-- Stores all college notices with audience, department, schedule, and status.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notices (
  notice_id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category ENUM(
    'Examination',
    'Placement',
    'Events',
    'Workshops',
    'Holidays',
    'Academic announcements',
    'General announcements'
  ) NOT NULL,
  audience ENUM('Students', 'Teachers', 'Everyone') NOT NULL DEFAULT 'Everyone',
  department VARCHAR(100) NOT NULL DEFAULT 'MCA (All Semesters)',
  attachment_path VARCHAR(500) NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  publish_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  status ENUM('draft', 'published') NOT NULL DEFAULT 'draft',
  is_pinned TINYINT(1) NOT NULL DEFAULT 0,
  created_by INT NOT NULL,

  CONSTRAINT fk_notices_admin
    FOREIGN KEY (created_by) REFERENCES admin(admin_id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,

  INDEX idx_notices_visibility (status, publish_date, expiry_date),
  INDEX idx_notices_audience (audience),
  INDEX idx_notices_category (category),
  INDEX idx_notices_department (department),
  INDEX idx_notices_pinned (is_pinned),
  INDEX idx_notices_created_by (created_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
