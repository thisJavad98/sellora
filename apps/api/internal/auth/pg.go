package auth

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

// PG is the PostgreSQL account store.
type PG struct {
	pool *pgxpool.Pool
}

// NewPG returns a store backed by pool.
func NewPG(pool *pgxpool.Pool) *PG {
	return &PG{pool: pool}
}

func (p *PG) CreateAccount(ctx context.Context, email, passwordHash, name, locale string) (Account, error) {
	tx, err := p.pool.Begin(ctx)
	if err != nil {
		return Account{}, err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	var id string
	err = tx.QueryRow(ctx, `
		INSERT INTO users (email, password_hash, status)
		VALUES ($1, $2, 'active')
		RETURNING id::text
	`, email, passwordHash).Scan(&id)
	if err != nil {
		if isUnique(err) {
			return Account{}, errEmailTaken
		}
		return Account{}, err
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO user_profiles (user_id, display_name, locale)
		VALUES ($1::uuid, $2, $3)
	`, id, name, locale)
	if err != nil {
		return Account{}, err
	}
	_, err = tx.Exec(ctx, `INSERT INTO user_preferences (user_id) VALUES ($1::uuid)`, id)
	if err != nil {
		return Account{}, err
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO auth_identities (user_id, provider, provider_subject)
		VALUES ($1::uuid, 'password', $2)
	`, id, id)
	if err != nil {
		return Account{}, err
	}
	if err := tx.Commit(ctx); err != nil {
		if isUnique(err) {
			return Account{}, errEmailTaken
		}
		return Account{}, err
	}
	return Account{ID: id, Email: email, Name: name, Locale: locale, Status: "active"}, nil
}

func (p *PG) FindByEmail(ctx context.Context, email string) (Account, error) {
	var account Account
	err := p.pool.QueryRow(ctx, `
		SELECT u.id::text, u.email, u.status, COALESCE(u.password_hash, ''),
		       COALESCE(p.display_name, ''), COALESCE(NULLIF(p.locale, 'en'), 'fa')
		FROM users u
		LEFT JOIN user_profiles p ON p.user_id = u.id
		WHERE u.email = $1 AND u.deleted_at IS NULL
	`, email).Scan(&account.ID, &account.Email, &account.Status, &account.PasswordHash, &account.Name, &account.Locale)
	if errors.Is(err, pgx.ErrNoRows) {
		return Account{}, ErrNotFound
	}
	return account, err
}

func (p *PG) InsertSession(ctx context.Context, userID, tokenHash, userAgent, ip string, expires time.Time) (string, error) {
	var ipArg any
	if ip != "" {
		ipArg = ip
	}
	var id string
	err := p.pool.QueryRow(ctx, `
		INSERT INTO sessions (user_id, token_hash, expires_at, user_agent, ip_address)
		VALUES ($1::uuid, $2, $3, $4, $5)
		RETURNING id::text
	`, userID, tokenHash, expires, userAgent, ipArg).Scan(&id)
	return id, err
}

func (p *PG) FindSession(ctx context.Context, tokenHash string) (string, Account, time.Time, error) {
	var sessionID string
	var account Account
	var expires time.Time
	err := p.pool.QueryRow(ctx, `
		SELECT s.id::text, s.expires_at, u.id::text, u.email, u.status,
		       COALESCE(p.display_name, ''), COALESCE(NULLIF(p.locale, 'en'), 'fa')
		FROM sessions s
		JOIN users u ON u.id = s.user_id
		LEFT JOIN user_profiles p ON p.user_id = u.id
		WHERE s.token_hash = $1
		  AND s.revoked_at IS NULL
		  AND s.expires_at > now()
		  AND u.deleted_at IS NULL
		  AND u.status = 'active'
	`, tokenHash).Scan(&sessionID, &expires, &account.ID, &account.Email, &account.Status, &account.Name, &account.Locale)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", Account{}, time.Time{}, ErrNotFound
	}
	return sessionID, account, expires, err
}

func (p *PG) Revoke(ctx context.Context, sessionID string) error {
	_, err := p.pool.Exec(ctx, `
		UPDATE sessions SET revoked_at = now()
		WHERE id = $1::uuid AND revoked_at IS NULL
	`, sessionID)
	return err
}

func (p *PG) Extend(ctx context.Context, sessionID string, expires time.Time) error {
	_, err := p.pool.Exec(ctx, `
		UPDATE sessions SET expires_at = $2, last_seen_at = now()
		WHERE id = $1::uuid AND revoked_at IS NULL
	`, sessionID, expires)
	return err
}

func (p *PG) UpdateProfile(ctx context.Context, userID, name, locale string) (Account, error) {
	var account Account
	err := p.pool.QueryRow(ctx, `
		UPDATE user_profiles
		SET display_name = $2, locale = $3, updated_at = now()
		WHERE user_id = $1::uuid
		RETURNING user_id::text, display_name, locale
	`, userID, name, locale).Scan(&account.ID, &account.Name, &account.Locale)
	if errors.Is(err, pgx.ErrNoRows) {
		return Account{}, ErrNotFound
	}
	if err != nil {
		return Account{}, err
	}
	err = p.pool.QueryRow(ctx, `SELECT email, status FROM users WHERE id = $1::uuid`, userID).Scan(&account.Email, &account.Status)
	return account, err
}

func isUnique(err error) bool {
	var pgErr *pgconn.PgError
	return errors.As(err, &pgErr) && pgErr.Code == "23505"
}
