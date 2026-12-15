-- +goose Up
-- Row Level Security is the next step and is not enabled.
-- The product is Persian only. Existing English profile rows follow that default.
UPDATE user_profiles SET locale = 'fa' WHERE locale <> 'fa';
ALTER TABLE user_profiles ALTER COLUMN locale SET DEFAULT 'fa';

-- +goose Down
ALTER TABLE user_profiles ALTER COLUMN locale SET DEFAULT 'en';
