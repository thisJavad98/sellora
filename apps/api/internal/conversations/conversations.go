package conversations

import (
	"context"

	"github.com/sellora/api/internal/platform/apperror"
)

// Conversation is the MVP entity. OrganizationID is empty for personal B2C.
type Conversation struct {
	ID             string
	OrganizationID string
	UserID         string
	Title          string
	Status         string
}

// Repository persists conversations for one owner. Tenant filters belong in
// the service once authorization exists.
type Repository interface {
	Create(ctx context.Context, conversation Conversation) error
	FindByID(ctx context.Context, id string) (Conversation, error)
	Delete(ctx context.Context, id string) error
}

// Service is the conversation use-case boundary, including runs.
type Service interface {
	Create(ctx context.Context, userID, organizationID, title string) (Conversation, error)
	List(ctx context.Context, userID, organizationID string) ([]Conversation, error)
	Get(ctx context.Context, id string) (Conversation, error)
	Delete(ctx context.Context, id string) error
	ListMessages(ctx context.Context, conversationID string) error
	CreateMessage(ctx context.Context, conversationID, body string) error
	StartRun(ctx context.Context, conversationID string) error
	Events(ctx context.Context, conversationID, runID string) error
	CancelRun(ctx context.Context, conversationID, runID string) error
}

// UnimplementedService refuses every operation, including runs.
type UnimplementedService struct{}

var _ Service = UnimplementedService{}

func (UnimplementedService) Create(context.Context, string, string, string) (Conversation, error) {
	return Conversation{}, apperror.NotImplemented("creating a conversation is not implemented")
}

func (UnimplementedService) List(context.Context, string, string) ([]Conversation, error) {
	return nil, apperror.NotImplemented("listing conversations is not implemented")
}

func (UnimplementedService) Get(context.Context, string) (Conversation, error) {
	return Conversation{}, apperror.NotImplemented("fetching a conversation is not implemented")
}

func (UnimplementedService) Delete(context.Context, string) error {
	return apperror.NotImplemented("deleting a conversation is not implemented")
}

func (UnimplementedService) ListMessages(context.Context, string) error {
	return apperror.NotImplemented("listing messages is not implemented")
}

func (UnimplementedService) CreateMessage(context.Context, string, string) error {
	return apperror.NotImplemented("creating a message is not implemented")
}

func (UnimplementedService) StartRun(context.Context, string) error {
	return apperror.NotImplemented("starting a conversation run is not implemented")
}

func (UnimplementedService) Events(context.Context, string, string) error {
	return apperror.NotImplemented("conversation run events are not implemented")
}

func (UnimplementedService) CancelRun(context.Context, string, string) error {
	return apperror.NotImplemented("cancelling a conversation run is not implemented")
}
