package admin

import "context"

// AuditLog is the MVP entity for one operator or tenant action.
type AuditLog struct {
	ID             string
	OrganizationID string
	ActorUserID    string
	Action         string
	ResourceType   string
	ResourceID     string
}

// Repository appends audit records. Records are not updated.
type Repository interface {
	Insert(ctx context.Context, entry AuditLog) error
	FindByID(ctx context.Context, id string) (AuditLog, error)
}

// Service is the admin use-case boundary.
type Service interface {
	Record(ctx context.Context, entry AuditLog) error
}
