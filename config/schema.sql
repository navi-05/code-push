CREATE TABLE IF NOT EXISTS bundles (
  id SERIAL PRIMARY KEY,
  version VARCHAR(50) NOT NULL,
  label VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  bundle_hash VARCHAR(255) NOT NULL,
  bundle_size BIGINT NOT NULL,
  bundle_url TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_bundles_created_at ON bundles(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bundles_is_active ON bundles(is_active);
