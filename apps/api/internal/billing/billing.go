package billing

import (
	"context"

	"github.com/sellora/api/internal/platform/apperror"
)

// Subscription is the MVP entity for the current tenant plan.
type Subscription struct {
	ID             string
	OrganizationID string
	PlanID         string
	Status         string
	Currency       string
	PriceMinor     int64
}

// Repository loads the current subscription. No implementation is wired.
type Repository interface {
	FindCurrent(ctx context.Context, organizationID string) (Subscription, error)
}

// Service is the billing use-case boundary.
type Service interface {
	ListPlans(ctx context.Context) error
	Current(ctx context.Context, organizationID string) (Subscription, error)
	Subscribe(ctx context.Context, organizationID, planID string) (Subscription, error)
	Usage(ctx context.Context, organizationID string) error
	Invoices(ctx context.Context, organizationID string) error
}

// UnimplementedService refuses every billing operation.
type UnimplementedService struct{}

var _ Service = UnimplementedService{}

func (UnimplementedService) ListPlans(context.Context) error {
	return apperror.NotImplemented("listing plans is not implemented")
}

func (UnimplementedService) Current(context.Context, string) (Subscription, error) {
	return Subscription{}, apperror.NotImplemented("current subscription lookup is not implemented")
}

func (UnimplementedService) Subscribe(context.Context, string, string) (Subscription, error) {
	return Subscription{}, apperror.NotImplemented("creating a subscription is not implemented")
}

func (UnimplementedService) Usage(context.Context, string) error {
	return apperror.NotImplemented("usage lookup is not implemented")
}

func (UnimplementedService) Invoices(context.Context, string) error {
	return apperror.NotImplemented("listing invoices is not implemented")
}
