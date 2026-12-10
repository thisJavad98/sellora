package conversations

import (
	"context"
	"errors"
	"time"
)

// ErrNotFound means the conversation is missing or belongs to someone else.
var ErrNotFound = errors.New("not found")

// Message is one turn stored for a conversation.
type Message struct {
	ID   string
	Role string
	Body string
}

// Record is one personal conversation. OrganizationID stays empty for B2C.
type Record struct {
	ID     string
	UserID string
	Title  string
	Status string
}

// Store persists one person's conversations. Every method takes that user id.
type Store interface {
	Create(ctx context.Context, userID, title string) (Record, error)
	List(ctx context.Context, userID string) ([]Record, error)
	Get(ctx context.Context, userID, id string) (Record, error)
	Delete(ctx context.Context, userID, id string) error
	ListMessages(ctx context.Context, userID, conversationID string) ([]Message, error)
	AddMessage(ctx context.Context, userID, conversationID, role, body, runID, model string) (Message, error)
	Touch(ctx context.Context, userID, conversationID, title string) error
	UsageSince(ctx context.Context, userID string, since time.Time) (int, error)
	LogUsage(ctx context.Context, userID, provider, model string, inputTokens, outputTokens int, costMinor int64) error
	FindByRun(ctx context.Context, userID, conversationID, runID string) (Message, error)
}
