-- +goose Up
-- Row Level Security is the next step and is not enabled.
-- These tables are written by later phases. Phase 00 inserts no rows.
-- cost_minor is an integer amount in currency minor units.

CREATE TABLE audit_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid REFERENCES organizations (id) ON DELETE SET NULL,
    actor_user_id uuid REFERENCES users (id) ON DELETE SET NULL,
    action text NOT NULL,
    resource_type text NOT NULL,
    resource_id uuid,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT audit_logs_action_not_blank CHECK (length(btrim(action)) > 0),
    CONSTRAINT audit_logs_resource_type_not_blank CHECK (length(btrim(resource_type)) > 0),
    CONSTRAINT audit_logs_metadata_object CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE INDEX audit_logs_org_created_idx ON audit_logs (organization_id, created_at DESC);
CREATE INDEX audit_logs_actor_created_idx ON audit_logs (actor_user_id, created_at DESC);

CREATE TABLE ai_usage_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid REFERENCES organizations (id) ON DELETE SET NULL,
    user_id uuid REFERENCES users (id) ON DELETE SET NULL,
    provider text NOT NULL,
    model text NOT NULL,
    input_tokens integer NOT NULL DEFAULT 0,
    output_tokens integer NOT NULL DEFAULT 0,
    cost_minor bigint NOT NULL DEFAULT 0,
    currency char(3) NOT NULL DEFAULT 'USD',
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT ai_usage_logs_provider_not_blank CHECK (length(btrim(provider)) > 0),
    CONSTRAINT ai_usage_logs_model_not_blank CHECK (length(btrim(model)) > 0),
    CONSTRAINT ai_usage_logs_tokens_nonnegative CHECK (input_tokens >= 0 AND output_tokens >= 0),
    CONSTRAINT ai_usage_logs_cost_nonnegative CHECK (cost_minor >= 0),
    CONSTRAINT ai_usage_logs_currency_check CHECK (currency ~ '^[A-Z]{3}$'),
    CONSTRAINT ai_usage_logs_metadata_object CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE INDEX ai_usage_logs_org_created_idx ON ai_usage_logs (organization_id, created_at DESC);
CREATE INDEX ai_usage_logs_user_created_idx ON ai_usage_logs (user_id, created_at DESC);

CREATE TABLE background_job_records (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid REFERENCES organizations (id) ON DELETE SET NULL,
    queue text NOT NULL,
    task_type text NOT NULL,
    status text NOT NULL,
    payload jsonb NOT NULL DEFAULT '{}'::jsonb,
    error text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    finished_at timestamptz,
    CONSTRAINT background_job_records_status_check CHECK (
        status IN ('pending', 'running', 'succeeded', 'failed', 'cancelled')
    ),
    CONSTRAINT background_job_records_queue_not_blank CHECK (length(btrim(queue)) > 0),
    CONSTRAINT background_job_records_task_type_not_blank CHECK (length(btrim(task_type)) > 0),
    CONSTRAINT background_job_records_payload_object CHECK (jsonb_typeof(payload) = 'object')
);

CREATE INDEX background_job_records_status_created_idx ON background_job_records (status, created_at);
CREATE INDEX background_job_records_queue_type_idx ON background_job_records (queue, task_type);
CREATE INDEX background_job_records_org_idx ON background_job_records (organization_id);

-- +goose Down
DROP TABLE IF EXISTS background_job_records;
DROP TABLE IF EXISTS ai_usage_logs;
DROP TABLE IF EXISTS audit_logs;
