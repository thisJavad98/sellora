package organizations

import (
	"context"

	"github.com/sellora/api/internal/platform/apperror"
)

// Organization is the MVP tenant entity.
type Organization struct {
	ID   string
	Name string
	Slug string
}

// Repository persists organizations. Membership rules are applied by Service.
type Repository interface {
	Create(ctx context.Context, organization Organization) error
	FindByID(ctx context.Context, id string) (Organization, error)
	Update(ctx context.Context, organization Organization) error
}

// Service is the tenant use-case boundary.
type Service interface {
	Create(ctx context.Context, name, slug string) (Organization, error)
	List(ctx context.Context) ([]Organization, error)
	Get(ctx context.Context, id string) (Organization, error)
	Update(ctx context.Context, id, name string) (Organization, error)
	Invite(ctx context.Context, organizationID, email, roleID string) error
}

// UnimplementedService refuses every operation.
type UnimplementedService struct{}

var _ Service = UnimplementedService{}

func (UnimplementedService) Create(context.Context, string, string) (Organization, error) {
	return Organization{}, apperror.NotImplemented("creating an organization is not implemented")
}

func (UnimplementedService) List(context.Context) ([]Organization, error) {
	return nil, apperror.NotImplemented("listing organizations is not implemented")
}

func (UnimplementedService) Get(context.Context, string) (Organization, error) {
	return Organization{}, apperror.NotImplemented("fetching an organization is not implemented")
}

func (UnimplementedService) Update(context.Context, string, string) (Organization, error) {
	return Organization{}, apperror.NotImplemented("updating an organization is not implemented")
}

func (UnimplementedService) Invite(context.Context, string, string, string) error {
	return apperror.NotImplemented("organization invitations are not implemented")
}
