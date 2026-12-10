-- +goose Up
-- Row Level Security is the next step and is not enabled.
-- organization_id NULL is reserved for a future explicitly licensed platform
-- record. It is not a place to store scraped content.
-- Money is integer minor units (price_minor) plus currency char(3).
-- embedding vector(1536) is a temporary default. It MUST change, and existing
-- rows must be re-embedded, when the embedding model is chosen.
-- embedding_model and embedding_version identify the producer.
-- No approximate-nearest-neighbor index is created while the dimension is provisional.

CREATE TABLE products (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id uuid REFERENCES organizations (id) ON DELETE CASCADE,
    name text NOT NULL,
    slug text NOT NULL,
    description text NOT NULL DEFAULT '',
    status text NOT NULL DEFAULT 'draft',
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT products_status_check CHECK (status IN ('draft', 'active', 'archived')),
    CONSTRAINT products_metadata_object CHECK (jsonb_typeof(metadata) = 'object'),
    CONSTRAINT products_name_not_blank CHECK (length(btrim(name)) > 0),
    CONSTRAINT products_slug_format CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

CREATE UNIQUE INDEX products_org_slug_key
    ON products (organization_id, slug)
    WHERE organization_id IS NOT NULL;

CREATE UNIQUE INDEX products_platform_slug_key
    ON products (slug)
    WHERE organization_id IS NULL;

CREATE TABLE product_variants (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    sku text,
    name text NOT NULL DEFAULT '',
    attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT product_variants_attributes_object CHECK (jsonb_typeof(attributes) = 'object')
);

CREATE INDEX product_variants_product_id_idx ON product_variants (product_id);
CREATE UNIQUE INDEX product_variants_sku_key ON product_variants (sku) WHERE sku IS NOT NULL;

CREATE TABLE product_images (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    url text NOT NULL,
    alt_text text NOT NULL DEFAULT '',
    position integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT product_images_position_nonnegative CHECK (position >= 0),
    CONSTRAINT product_images_url_not_blank CHECK (length(btrim(url)) > 0)
);

CREATE INDEX product_images_product_position_idx ON product_images (product_id, position);

CREATE TABLE product_offers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    variant_id uuid REFERENCES product_variants (id) ON DELETE CASCADE,
    currency char(3) NOT NULL,
    price_minor bigint NOT NULL,
    compare_at_price_minor bigint,
    source_name text NOT NULL DEFAULT '',
    source_url text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT product_offers_currency_check CHECK (currency ~ '^[A-Z]{3}$'),
    CONSTRAINT product_offers_price_nonnegative CHECK (price_minor >= 0),
    CONSTRAINT product_offers_compare_nonnegative CHECK (
        compare_at_price_minor IS NULL OR compare_at_price_minor >= 0
    )
);

CREATE INDEX product_offers_product_id_idx ON product_offers (product_id);
CREATE INDEX product_offers_variant_id_idx ON product_offers (variant_id);

CREATE TABLE product_embeddings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    embedding vector(1536) NOT NULL,
    embedding_model text NOT NULL,
    embedding_version text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT product_embeddings_identity_unique UNIQUE (product_id, embedding_model, embedding_version),
    CONSTRAINT product_embeddings_model_not_blank CHECK (length(btrim(embedding_model)) > 0),
    CONSTRAINT product_embeddings_version_not_blank CHECK (length(btrim(embedding_version)) > 0)
);

CREATE INDEX product_embeddings_product_id_idx ON product_embeddings (product_id);

-- +goose Down
DROP TABLE IF EXISTS product_embeddings;
DROP TABLE IF EXISTS product_offers;
DROP TABLE IF EXISTS product_images;
DROP TABLE IF EXISTS product_variants;
DROP TABLE IF EXISTS products;
