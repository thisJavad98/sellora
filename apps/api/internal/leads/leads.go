package leads

import "context"

// Lead is the MVP entity.
type Lead struct {
	ID             string
	OrganizationID string
	ConversationID string
	Status         string
	ContactEmail   string
}

// Repository persists leads.
type Repository interface {
	Create(ctx context.Context, lead Lead) error
	FindByID(ctx context.Context, id string) (Lead, error)
}

// Service is the lead use-case boundary.
type Service interface {
	Create(ctx context.Context, lead Lead) (Lead, error)
	Get(ctx context.Context, id string) (Lead, error)
}
