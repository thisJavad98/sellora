-- +goose Up
-- Row Level Security is the next step and is not enabled.
-- Seeded roles and permissions are not enforced by the API in phase 00.

CREATE TABLE organizations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    slug text NOT NULL,
    status text NOT NULL DEFAULT 'active',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT organizations_slug_unique UNIQUE (slug),
    CONSTRAINT organizations_slug_format CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
    CONSTRAINT organizations_status_check CHECK (status IN ('active', 'suspended')),
    CONSTRAINT organizations_name_not_blank CHECK (length(btrim(name)) > 0)
);

-- organization_id NULL means a system role shared by every tenant.
CREATE TABLE roles (
    id uuid PRIMARY KEY,
    organization_id uuid REFERENCES organizations (id) ON DELETE CASCADE,
    name text NOT NULL,
    description text NOT NULL DEFAULT '',
    is_system boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT roles_name_not_blank CHECK (length(btrim(name)) > 0)
);

CREATE UNIQUE INDEX roles_system_name_key
    ON roles (name)
    WHERE organization_id IS NULL;

CREATE UNIQUE INDEX roles_organization_name_key
    ON roles (organization_id, name)
    WHERE organization_id IS NOT NULL;

CREATE TABLE permissions (
    id uuid PRIMARY KEY,
    key text NOT NULL,
    description text NOT NULL DEFAULT '',
    CONSTRAINT permissions_key_unique UNIQUE (key),
    CONSTRAINT permissions_key_not_blank CHECK (length(btrim(key)) > 0)
);

CREATE TABLE role_permissions (
    role_id uuid NOT NULL REFERENCES roles (id) ON DELETE CASCADE,
    permission_id uuid NOT NULL REFERENCES permissions (id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

CREATE INDEX role_permissions_permission_id_idx ON role_permissions (permission_id);

CREATE TABLE organization_members (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    role_id uuid NOT NULL REFERENCES roles (id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT organization_members_org_user_unique UNIQUE (organization_id, user_id)
);

CREATE INDEX organization_members_user_id_idx ON organization_members (user_id);
CREATE INDEX organization_members_role_id_idx ON organization_members (role_id);

CREATE TABLE organization_invitations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
    email citext NOT NULL,
    role_id uuid NOT NULL REFERENCES roles (id) ON DELETE RESTRICT,
    token_hash text NOT NULL,
    invited_by uuid REFERENCES users (id) ON DELETE SET NULL,
    expires_at timestamptz NOT NULL,
    accepted_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT organization_invitations_token_hash_unique UNIQUE (token_hash)
);

CREATE UNIQUE INDEX organization_invitations_pending_email_key
    ON organization_invitations (organization_id, email)
    WHERE accepted_at IS NULL;

CREATE INDEX organization_invitations_role_id_idx ON organization_invitations (role_id);
CREATE INDEX organization_invitations_invited_by_idx ON organization_invitations (invited_by);

INSERT INTO roles (id, organization_id, name, description, is_system) VALUES
    ('10000000-0000-4000-8000-000000000001', NULL, 'owner', 'Full control of the organization, including billing.', true),
    ('10000000-0000-4000-8000-000000000002', NULL, 'admin', 'Manages members and product data. Does not manage billing.', true),
    ('10000000-0000-4000-8000-000000000003', NULL, 'member', 'Works with catalog and conversations.', true),
    ('10000000-0000-4000-8000-000000000004', NULL, 'viewer', 'Reads organization, catalog, conversation, and billing data.', true);

INSERT INTO permissions (id, key, description) VALUES
    ('20000000-0000-4000-8000-000000000001', 'organization.read', 'Read organization profile and membership.'),
    ('20000000-0000-4000-8000-000000000002', 'organization.write', 'Update the organization profile.'),
    ('20000000-0000-4000-8000-000000000003', 'organization.members.manage', 'Invite members and change roles.'),
    ('20000000-0000-4000-8000-000000000004', 'catalog.read', 'Read products.'),
    ('20000000-0000-4000-8000-000000000005', 'catalog.write', 'Create and update products.'),
    ('20000000-0000-4000-8000-000000000006', 'conversations.read', 'Read conversations.'),
    ('20000000-0000-4000-8000-000000000007', 'conversations.write', 'Create conversations and messages.'),
    ('20000000-0000-4000-8000-000000000008', 'billing.read', 'Read the subscription, usage, and invoices.'),
    ('20000000-0000-4000-8000-000000000009', 'billing.manage', 'Change the subscription.');

INSERT INTO role_permissions (role_id, permission_id)
SELECT '10000000-0000-4000-8000-000000000001', id FROM permissions;

INSERT INTO role_permissions (role_id, permission_id)
SELECT '10000000-0000-4000-8000-000000000002', id
FROM permissions
WHERE key <> 'billing.manage';

INSERT INTO role_permissions (role_id, permission_id)
SELECT '10000000-0000-4000-8000-000000000003', id
FROM permissions
WHERE key IN (
    'organization.read',
    'catalog.read',
    'catalog.write',
    'conversations.read',
    'conversations.write'
);

INSERT INTO role_permissions (role_id, permission_id)
SELECT '10000000-0000-4000-8000-000000000004', id
FROM permissions
WHERE key IN (
    'organization.read',
    'catalog.read',
    'conversations.read',
    'billing.read'
);

-- +goose Down
DROP TABLE IF EXISTS organization_invitations;
DROP TABLE IF EXISTS organization_members;
DROP TABLE IF EXISTS role_permissions;
DROP TABLE IF EXISTS permissions;
DROP TABLE IF EXISTS roles;
DROP TABLE IF EXISTS organizations;
