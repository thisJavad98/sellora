-- name: GetUserByID :one
SELECT
    id,
    email::text AS email,
    status,
    created_at,
    updated_at
FROM users
WHERE id = $1
  AND deleted_at IS NULL;
