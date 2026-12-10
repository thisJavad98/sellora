package users

import "context"

// User is the MVP entity. Email is the login identifier owned with auth;
// this package stores the profile fields the product shows.
type User struct {
	ID          string
	Email       string
	DisplayName string
	Locale      string
	Timezone    string
}

// Repository loads and updates profiles. No implementation is wired.
type Repository interface {
	FindByID(ctx context.Context, id string) (User, error)
	Update(ctx context.Context, user User) error
}

// Service is the profile use-case boundary.
type Service interface {
	Get(ctx context.Context, id string) (User, error)
	Update(ctx context.Context, user User) (User, error)
}
