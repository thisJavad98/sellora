package auth

import (
	"context"
	"errors"
	"strings"
	"testing"

	"golang.org/x/crypto/bcrypt"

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

func TestPasswordVerifiesWithNewAndExistingHashes(t *testing.T) {
	password := strings.Repeat("بنفشه آسمان کهربا زیتون ", 3)
	hash, err := hashPassword(password)
	if err != nil {
		t.Fatal(err)
	}
	otherHash, err := hashPassword(password)
	if err != nil {
		t.Fatal(err)
	}
	if hash == otherHash || !checkPassword(hash, password) || checkPassword(hash, strings.TrimSpace(password)) {
		t.Fatal("new passwords must use unique salts and verify the full password")
	}

	olderPassword := "legacy-8"
	legacy, err := bcrypt.GenerateFromPassword([]byte(olderPassword), bcrypt.MinCost)
	if err != nil {
		t.Fatal(err)
	}
	if !checkPassword(string(legacy), olderPassword) || checkPassword(string(legacy), olderPassword+"!wrong") {
		t.Fatal("existing bcrypt credentials must still verify")
	}
}

func TestRegisterRejectsShortAndPredictablePasswords(t *testing.T) {
	service := NewLive(nil, false)
	for _, test := range []struct {
		password string
		code     string
	}{
		{strings.Repeat("س", 14), "invalid_password"},
		{strings.Repeat("س", 129), "invalid_password"},
		{strings.Repeat("گل", 12), "weak_password"},
		{"password123456789", "weak_password"},
	} {
		_, err := service.Register(context.Background(), "person@example.com", test.password, "Person", "en", "", "")
		var response *apperror.Error
		if !errors.As(err, &response) || response.Code != test.code {
			t.Fatalf("expected %s, got %v", test.code, err)
		}
	}
}
