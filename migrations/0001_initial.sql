PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS countries (code TEXT PRIMARY KEY,name TEXT NOT NULL,default_language TEXT NOT NULL,emergency_number TEXT NOT NULL,emergency_label TEXT NOT NULL,verified_at TEXT,is_active INTEGER NOT NULL DEFAULT 0 CHECK(is_active IN (0,1)));
CREATE TABLE IF NOT EXISTS support_organizations (id TEXT PRIMARY KEY,country_code TEXT NOT NULL REFERENCES countries(code),name TEXT NOT NULL,category TEXT NOT NULL,public_url TEXT,public_phone TEXT,languages_json TEXT NOT NULL DEFAULT '[]',verification_status TEXT NOT NULL DEFAULT 'pending' CHECK(verification_status IN ('pending','verified','suspended')),last_verified_at TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS resources (id TEXT PRIMARY KEY,country_code TEXT NOT NULL REFERENCES countries(code),category TEXT NOT NULL,title TEXT NOT NULL,description TEXT,organization_id TEXT REFERENCES support_organizations(id),public_url TEXT,public_phone TEXT,is_verified INTEGER NOT NULL DEFAULT 0 CHECK(is_verified IN (0,1)),last_verified_at TEXT);
CREATE INDEX IF NOT EXISTS idx_org_country_status ON support_organizations(country_code,verification_status);
CREATE INDEX IF NOT EXISTS idx_resources_country_category ON resources(country_code,category);
-- Portugal is the only active country seed in Sprint 1. Verify official data before launch.
INSERT OR IGNORE INTO countries(code,name,default_language,emergency_number,emergency_label,verified_at,is_active) VALUES('PT','Portugal','pt','112','Número Europeu de Emergência',NULL,1);
