package auth

import (
	"context"
	"errors"
	"time"
)

// ErrNotFound means the row is missing or no longer valid.
var ErrNotFound = errors.New("not found")

// Account is a person who can sign in. PasswordHash is never written to JSON.
type Account struct {
	ID           string
	Email        string
	Name         string
	Locale       string
	Status       string
	PasswordHash string
}

// Store persists accounts and sessions. Implementations filter by the
// account that owns the row.
type Store interface {
	CreateAccount(ctx context.Context, email, passwordHash, name, locale string) (Account, error)
	FindByEmail(ctx context.Context, email string) (Account, error)
	InsertSession(ctx context.Context, userID, tokenHash, userAgent, ip string, expires time.Time) (string, error)
	FindSession(ctx context.Context, tokenHash string) (sessionID string, account Account, expires time.Time, err error)
	Revoke(ctx context.Context, sessionID string) error
	Extend(ctx context.Context, sessionID string, expires time.Time) error
	UpdateProfile(ctx context.Context, userID, name, locale string) (Account, error)
}
