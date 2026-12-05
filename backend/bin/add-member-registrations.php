<?php
declare(strict_types=1);
// Creates ONLY the member_registrations table (new member registration form).
// Touches no existing table. Safe to re-run: CREATE TABLE IF NOT EXISTS.
// Usage (from the site dir): php backend/bin/add-member-registrations.php
if (PHP_SAPI !== 'cli') exit(1);
require __DIR__ . '/../src/helpers.php';

db()->exec("CREATE TABLE IF NOT EXISTS member_registrations (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(10) NOT NULL,
  whatsapp VARCHAR(10) NOT NULL,
  gothram VARCHAR(80) NOT NULL,
  native VARCHAR(120) NOT NULL,
  present_address VARCHAR(500) NOT NULL,
  area VARCHAR(120) NOT NULL,
  pin_code CHAR(6) NOT NULL,
  ref1_name VARCHAR(120) NOT NULL,
  ref1_phone VARCHAR(10) NOT NULL,
  ref2_name VARCHAR(120) NOT NULL,
  ref2_phone VARCHAR(10) NOT NULL,
  ip VARCHAR(45) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_mr_phone (phone),
  KEY idx_mr_ip_created (ip, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

// Mail delivery status for the notification sent to the registration recipient.
db()->exec("ALTER TABLE member_registrations
    ADD COLUMN IF NOT EXISTS mail_status VARCHAR(10) NOT NULL DEFAULT 'pending',
    ADD COLUMN IF NOT EXISTS mail_sent_at DATETIME NULL,
    ADD COLUMN IF NOT EXISTS mail_error VARCHAR(255) NULL");

echo "member_registrations table ready.\n";
