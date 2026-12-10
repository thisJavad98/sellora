# Phase 00 data model

This diagram includes only the tables Goose actually creates. Row Level Security is not enabled on any table. The migrations record that in SQL: `Row Level Security is the next step and is not enabled.`

Primary keys are UUIDs and timestamps are `timestamptz`. Money is stored as `bigint` in minor units plus `char(3)`, not as the `money` type. `jsonb` is only for flexible metadata.

The embedding dimension on `product_embeddings` is temporarily `vector(1536)`. That number has to change when the embedding model is chosen. The columns `embedding_model` and `embedding_version` keep the producer of the vector. An approximate nearest-neighbor index is not created.

## Migrated tables

```mermaid
erDiagram
    users ||--|| user_profiles : has
    users ||--o| user_preferences : has
    users ||--o{ auth_identities : has
    users ||--o{ sessions : has
    organizations ||--o{ organization_members : has
    users ||--o{ organization_members : joins
    roles ||--o{ organization_members : assigns
    organizations ||--o{ organization_invitations : invites
    roles ||--o{ organization_invitations : offers
    users ||--o{ organization_invitations : sent
    roles ||--o{ role_permissions : grants
    permissions ||--o{ role_permissions : included
    organizations |o--o{ roles : customizes
    users ||--o{ conversations : owns
    organizations |o--o{ conversations : scopes
    conversations ||--o{ messages : contains
    users ||--o{ messages : actor
    organizations |o--o{ messages : scopes
    messages ||--o{ message_attachments : attaches
    messages ||--o{ message_citations : cites
    messages ||--o{ message_feedback : receives
    users ||--o{ message_feedback : writes
    organizations |o--o{ products : owns
    products ||--o{ product_variants : has
    products ||--o{ product_images : has
    products ||--o{ product_offers : prices
    product_variants |o--o{ product_offers : prices
    products ||--o{ product_embeddings : embeds
    organizations |o--o{ audit_logs : records
    users |o--o{ audit_logs : acts
    organizations |o--o{ ai_usage_logs : consumes
    users |o--o{ ai_usage_logs : consumes
    organizations |o--o{ background_job_records : tracks
```

### Identity

`users`, `user_profiles`, `user_preferences`, `auth_identities`, `sessions`.

Email is unique through `citext`. The `pgvector/pgvector:pg16` image includes the contrib extension. If a later image does not include `citext`, this column has to change before the migration runs. `password_hash` stores only a hash, and phase 00 writes no password. `sessions.token_hash` is the hash of the cookie. The raw session value is not stored.

### Organizations

`organizations`, `roles`, `permissions`, `role_permissions`, `organization_members`, `organization_invitations`.

A system role has an empty `organization_id`. Stable identifiers:

| Role | UUID |
| --- | --- |
| `owner` | `10000000-0000-4000-8000-000000000001` |
| `admin` | `10000000-0000-4000-8000-000000000002` |
| `member` | `10000000-0000-4000-8000-000000000003` |
| `viewer` | `10000000-0000-4000-8000-000000000004` |

`owner` has every permission. `admin` has every permission except `billing.manage`. `member` can read the organization and work on the catalog and conversations. `viewer` can only read the organization, catalog, conversations, and billing. The API does not enforce these permissions yet.

### Conversations

`conversations`, `messages`, `message_attachments`, `message_citations`, `message_feedback`.

`user_id` is required on a conversation and on a message. `organization_id` is empty for a personal B2C purchase and set for B2B. An `assistant` or `tool` message keeps the user who owns the conversation, not a model identity. No trigger aligns a message's `organization_id` with the conversation. That check belongs in application authorization later.

### Catalog

`products`, `product_variants`, `product_images`, `product_offers`, `product_embeddings`.

An empty `products.organization_id` is for a platform record created later with an explicit permission. It is not a place for scraped content. Price lives in `product_offers.price_minor` and `currency`.

### Audit and background work

`audit_logs`, `ai_usage_logs`, `background_job_records`.

Phase 00 writes nothing to these tables. Model cost lives in `ai_usage_logs.cost_minor`.

## Planned tables that are not migrated

These names are the next design. They do not exist in the database:

- Agents: `agents`, `agent_versions`
- Knowledge: `knowledge_bases`, `knowledge_documents`, `knowledge_websites`, `knowledge_chunks`
- Search: `searches`, `search_results`, `search_feedback`
- Instagram: `instagram_connections`, `instagram_reels`, `reel_analyses`
- Leads: `leads`
- Billing: `plans`, `subscriptions`, `invoices`, `usage_counters`
- A buyer saving a product: `product_saves`
- Recommendations: `recommendations`

Until these tables are migrated, the matching HTTP routes are `501` and return no data.
