package catalog

import (
	"context"

	"github.com/sellora/api/internal/platform/apperror"
)

// Product is the MVP catalog entity. OrganizationID is empty only for a future
// explicitly licensed platform record, not for scraped content.
type Product struct {
	ID             string
	OrganizationID string
	Name           string
	Slug           string
	Status         string
}

// Repository persists products. Offers and embeddings are reached from the
// product id once those use cases exist.
type Repository interface {
	Create(ctx context.Context, product Product) error
	FindByID(ctx context.Context, id string) (Product, error)
	Update(ctx context.Context, product Product) error
	List(ctx context.Context, organizationID string) ([]Product, error)
}

// Service is the catalog use-case boundary.
type Service interface {
	List(ctx context.Context, organizationID string) ([]Product, error)
	Create(ctx context.Context, product Product) (Product, error)
	Get(ctx context.Context, id string) (Product, error)
	Update(ctx context.Context, product Product) (Product, error)
	Import(ctx context.Context, organizationID string) error
	Compare(ctx context.Context, productIDs []string) error
	Save(ctx context.Context, userID, productID string) error
	Unsave(ctx context.Context, userID, productID string) error
}

// UnimplementedService refuses every catalog operation.
type UnimplementedService struct{}

var _ Service = UnimplementedService{}

func (UnimplementedService) List(context.Context, string) ([]Product, error) {
	return nil, apperror.NotImplemented("listing products is not implemented")
}

func (UnimplementedService) Create(context.Context, Product) (Product, error) {
	return Product{}, apperror.NotImplemented("creating a product is not implemented")
}

func (UnimplementedService) Get(context.Context, string) (Product, error) {
	return Product{}, apperror.NotImplemented("fetching a product is not implemented")
}

func (UnimplementedService) Update(context.Context, Product) (Product, error) {
	return Product{}, apperror.NotImplemented("updating a product is not implemented")
}

func (UnimplementedService) Import(context.Context, string) error {
	return apperror.NotImplemented("product import is not implemented")
}

func (UnimplementedService) Compare(context.Context, []string) error {
	return apperror.NotImplemented("product comparison is not implemented")
}

func (UnimplementedService) Save(context.Context, string, string) error {
	return apperror.NotImplemented("saving a product is not implemented")
}

func (UnimplementedService) Unsave(context.Context, string, string) error {
	return apperror.NotImplemented("removing a saved product is not implemented")
}
