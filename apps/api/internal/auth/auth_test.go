package auth

import (
	"context"
	"errors"
	"testing"

	"github.com/sellora/api/internal/platform/apperror"
)

func TestUnimplementedAuthIsTyped(t *testing.T) {
	svc := UnimplementedService{}
	cases := []struct {
		name string
		err  error
	}{
		{name: "register", err: svc.Register(context.Background(), RegisterInput{Email: "a@example.com", Password: "secret"})},
		{name: "login", err: svc.Login(context.Background(), LoginInput{Email: "a@example.com", Password: "secret"})},
		{name: "logout", err: svc.Logout(context.Background(), "session")},
		{name: "refresh", err: svc.Refresh(context.Background(), "session")},
	}
	_, meErr := svc.Me(context.Background(), "session")
	cases = append(cases, struct {
		name string
		err  error
	}{name: "me", err: meErr})

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			var apiErr *apperror.Error
			if !errors.As(tc.err, &apiErr) {
				t.Fatalf("error type %T", tc.err)
			}
			if apiErr.Code != "not_implemented" || apiErr.Status != 501 || apiErr.Message == "" {
				t.Fatalf("unexpected error: %#v", apiErr)
			}
		})
	}
}
