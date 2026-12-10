-- +goose Up
-- pgcrypto is enabled because this phase requires it. PostgreSQL 16 already
-- provides gen_random_uuid() without the extension.
-- citext ships in postgresql-contrib, which pgvector/pgvector:pg16 includes.
-- If a future image omits contrib, replace citext columns before migrating.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS vector;

-- +goose Down
DROP EXTENSION IF EXISTS vector;
DROP EXTENSION IF EXISTS citext;
DROP EXTENSION IF EXISTS pgcrypto;
