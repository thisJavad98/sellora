-- +goose Up
-- Row Level Security is the next step and is not enabled.
-- organization_id is NULL for a personal B2C conversation and set for a B2B tenant.
-- user_id is required on conversations and messages.
-- Assistant and tool messages store the user who owns the conversation, not an AI principal.
-- Application code must copy organization_id from the conversation onto each message.
-- No trigger enforces that copy in phase 00.

CREATE TABLE conversations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid REFERENCES organizations (id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    title text NOT NULL DEFAULT '',
    status text NOT NULL DEFAULT 'open',
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT conversations_status_check CHECK (status IN ('open', 'archived')),
    CONSTRAINT conversations_metadata_object CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE INDEX conversations_user_updated_idx ON conversations (user_id, updated_at DESC);
CREATE INDEX conversations_org_updated_idx ON conversations (organization_id, updated_at DESC)
    WHERE organization_id IS NOT NULL;

CREATE TABLE messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id uuid NOT NULL REFERENCES conversations (id) ON DELETE CASCADE,
    organization_id uuid REFERENCES organizations (id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    role text NOT NULL,
    body text NOT NULL DEFAULT '',
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT messages_role_check CHECK (role IN ('user', 'assistant', 'system', 'tool')),
    CONSTRAINT messages_metadata_object CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE INDEX messages_conversation_created_idx ON messages (conversation_id, created_at);
CREATE INDEX messages_user_id_idx ON messages (user_id);
CREATE INDEX messages_org_created_idx ON messages (organization_id, created_at)
    WHERE organization_id IS NOT NULL;

CREATE TABLE message_attachments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id uuid NOT NULL REFERENCES messages (id) ON DELETE CASCADE,
    kind text NOT NULL,
    url text,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT message_attachments_kind_not_blank CHECK (length(btrim(kind)) > 0),
    CONSTRAINT message_attachments_metadata_object CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE INDEX message_attachments_message_id_idx ON message_attachments (message_id);

CREATE TABLE message_citations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id uuid NOT NULL REFERENCES messages (id) ON DELETE CASCADE,
    source_type text NOT NULL,
    source_id text,
    url text,
    title text NOT NULL DEFAULT '',
    snippet text NOT NULL DEFAULT '',
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT message_citations_source_type_not_blank CHECK (length(btrim(source_type)) > 0)
);

CREATE INDEX message_citations_message_id_idx ON message_citations (message_id);

CREATE TABLE message_feedback (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id uuid NOT NULL REFERENCES messages (id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    rating smallint NOT NULL,
    comment text,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT message_feedback_rating_check CHECK (rating IN (-1, 1)),
    CONSTRAINT message_feedback_message_user_unique UNIQUE (message_id, user_id)
);

CREATE INDEX message_feedback_user_id_idx ON message_feedback (user_id);

-- +goose Down
DROP TABLE IF EXISTS message_feedback;
DROP TABLE IF EXISTS message_citations;
DROP TABLE IF EXISTS message_attachments;
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS conversations;
