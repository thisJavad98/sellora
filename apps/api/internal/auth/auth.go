package auth

import (
	"context"
	"time"

	"github.com/sellora/api/internal/platform/apperror"
)

// Session is the MVP entity. TokenHash is a hash, never the raw cookie value.
type Session struct {
	ID        string
	UserID    string
	TokenHash string
	ExpiresAt time.Time
	RevokedAt *time.Time
}

// RegisterInput is the future registration payload. Phase 00 does not read it.
type RegisterInput struct {
	Email    string
	Password string
}

// LoginInput is the future password login payload. Phase 00 does not read it.
type LoginInput struct {
	Email    string
	Password string
}

// Repository persists sessions. No implementation is wired.
type Repository interface {
	Create(ctx context.Context, session Session) error
	FindByTokenHash(ctx context.Context, tokenHash string) (Session, error)
	Revoke(ctx context.Context, id string) error
}

// Service is the authentication use-case boundary.
type Service interface {
	Register(ctx context.Context, in RegisterInput) error
	Login(ctx context.Context, in LoginInput) error
	Logout(ctx context.Context, sessionID string) error
	Refresh(ctx context.Context, sessionID string) error
	Me(ctx context.Context, sessionID string) (string, error)
}

// UnimplementedService refuses every operation with a typed error.
type UnimplementedService struct{}

var _ Service = UnimplementedService{}

func (UnimplementedService) Register(context.Context, RegisterInput) error {
	return apperror.NotImplemented("registration is not implemented")
}

func (UnimplementedService) Login(context.Context, LoginInput) error {
	return apperror.NotImplemented("login is not implemented")
}

func (UnimplementedService) Logout(context.Context, string) error {
	return apperror.NotImplemented("logout is not implemented")
}

func (UnimplementedService) Refresh(context.Context, string) error {
	return apperror.NotImplemented("session refresh is not implemented")
}

func (UnimplementedService) Me(context.Context, string) (string, error) {
	return "", apperror.NotImplemented("current user lookup is not implemented")
}
