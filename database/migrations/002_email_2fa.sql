-- Ajout des champs pour la double authentification par code e-mail sur les sessions.

ALTER TABLE sessions
  ADD COLUMN two_factor_code_hash CHAR(64) NULL AFTER two_factor_verified,
  ADD COLUMN two_factor_expires_at DATETIME NULL AFTER two_factor_code_hash,
  ADD COLUMN two_factor_attempts INT UNSIGNED NOT NULL DEFAULT 0 AFTER two_factor_expires_at;
