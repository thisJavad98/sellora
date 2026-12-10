package analytics

import "context"

// AIUsage is the MVP entity. CostMinor is an integer in Currency.
type AIUsage struct {
	ID             string
	OrganizationID string
	UserID         string
	Provider       string
	Model          string
	InputTokens    int
	OutputTokens   int
	CostMinor      int64
	Currency       string
}

// Repository appends usage facts. It does not compute a bill.
type Repository interface {
	Insert(ctx context.Context, usage AIUsage) error
}

// Service is the analytics use-case boundary.
type Service interface {
	Record(ctx context.Context, usage AIUsage) error
}
