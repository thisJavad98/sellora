package discovery

import (
	"context"

	"github.com/sellora/api/internal/platform/apperror"
)

// Search is the MVP entity for one discovery request.
type Search struct {
	ID             string
	UserID         string
	OrganizationID string
	Query          string
	Status         string
}

// Repository persists search requests. Result rows are a later table.
type Repository interface {
	Create(ctx context.Context, search Search) error
	FindByID(ctx context.Context, id string) (Search, error)
}

// Service is the discovery use-case boundary.
type Service interface {
	Create(ctx context.Context, userID, query string) (Search, error)
	Get(ctx context.Context, id string) (Search, error)
	Results(ctx context.Context, id string) error
	Feedback(ctx context.Context, id string, rating int) error
}

// UnimplementedService refuses every search operation.
type UnimplementedService struct{}

var _ Service = UnimplementedService{}

func (UnimplementedService) Create(context.Context, string, string) (Search, error) {
	return Search{}, apperror.NotImplemented("search is not implemented")
}

func (UnimplementedService) Get(context.Context, string) (Search, error) {
	return Search{}, apperror.NotImplemented("fetching a search is not implemented")
}

func (UnimplementedService) Results(context.Context, string) error {
	return apperror.NotImplemented("search results are not implemented")
}

func (UnimplementedService) Feedback(context.Context, string, int) error {
	return apperror.NotImplemented("search feedback is not implemented")
}
