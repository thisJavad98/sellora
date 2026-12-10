package instagram

import (
	"context"

	"github.com/sellora/api/internal/platform/apperror"
)

// Connection is the MVP entity: one professional account linked to a tenant
// after a future OAuth grant. Phase 00 stores no tokens.
type Connection struct {
	ID             string
	OrganizationID string
	Status         string
}

// Repository persists connections. Tokens, if they are ever stored, must be
// encrypted and are not part of this entity.
type Repository interface {
	Save(ctx context.Context, connection Connection) error
	FindByOrganization(ctx context.Context, organizationID string) (Connection, error)
}

// Service is the Instagram use-case boundary.
// Search refuses unrestricted Reel lookup. It is not a successful empty search.
type Service interface {
	Status(ctx context.Context, organizationID string) (Connection, error)
	Connect(ctx context.Context, organizationID string) error
	Callback(ctx context.Context, query string) error
	Disconnect(ctx context.Context, organizationID string) error
	ImportReel(ctx context.Context, organizationID, submittedURL string) error
	GetReel(ctx context.Context, id string) error
	Search(ctx context.Context, organizationID, query string) error
}

// UnimplementedService refuses every Instagram operation.
type UnimplementedService struct{}

var _ Service = UnimplementedService{}

func (UnimplementedService) Status(context.Context, string) (Connection, error) {
	return Connection{}, apperror.NotImplemented("instagram connection status is not implemented")
}

func (UnimplementedService) Connect(context.Context, string) error {
	return apperror.NotImplemented("instagram connect is not implemented")
}

func (UnimplementedService) Callback(context.Context, string) error {
	return apperror.NotImplemented("instagram callback is not implemented")
}

func (UnimplementedService) Disconnect(context.Context, string) error {
	return apperror.NotImplemented("instagram disconnect is not implemented")
}

func (UnimplementedService) ImportReel(context.Context, string, string) error {
	return apperror.NotImplemented("instagram reel import is not implemented")
}

func (UnimplementedService) GetReel(context.Context, string) error {
	return apperror.NotImplemented("fetching an instagram reel is not implemented")
}

func (UnimplementedService) Search(context.Context, string, string) error {
	return apperror.NotImplemented("instagram search is not implemented")
}
