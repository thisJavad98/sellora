package conversations

import (
	"context"
	"errors"
	"net/http"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/google/uuid"

	"github.com/sellora/api/internal/ai"
	"github.com/sellora/api/internal/platform/apperror"
)

const (
	dailyRunLimit = 30
	maxBodyRunes  = 4000
)

// Completer calls the model. Tests substitute a fake.
type Completer interface {
	Complete(ctx context.Context, messages []ai.Message) (ai.Result, error)
}

// Live is the working conversation service.
type Live struct {
	store Store
	model Completer
	now   func() time.Time
}

// NewLive returns a service. model may be called only after the quota check.
func NewLive(store Store, model Completer) *Live {
	return &Live{store: store, model: model, now: time.Now}
}

func (l *Live) Create(ctx context.Context, userID, title string) (Record, error) {
	if err := requireUser(userID); err != nil {
		return Record{}, err
	}
	title = trimTitle(title)
	record, err := l.store.Create(ctx, userID, title)
	if err != nil {
		return Record{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	return record, nil
}

func (l *Live) List(ctx context.Context, userID string) ([]Record, error) {
	if err := requireUser(userID); err != nil {
		return nil, err
	}
	records, err := l.store.List(ctx, userID)
	if err != nil {
		return nil, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	if records == nil {
		records = []Record{}
	}
	return records, nil
}

func (l *Live) Get(ctx context.Context, userID, id string) (Record, error) {
	if err := requireUser(userID); err != nil {
		return Record{}, err
	}
	record, err := l.store.Get(ctx, userID, id)
	if errors.Is(err, ErrNotFound) {
		return Record{}, notFound()
	}
	if err != nil {
		return Record{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	return record, nil
}

func (l *Live) Delete(ctx context.Context, userID, id string) error {
	if err := requireUser(userID); err != nil {
		return err
	}
	err := l.store.Delete(ctx, userID, id)
	if errors.Is(err, ErrNotFound) {
		return notFound()
	}
	if err != nil {
		return apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	return nil
}

func (l *Live) Messages(ctx context.Context, userID, conversationID string) ([]Message, error) {
	messages, err := l.store.ListMessages(ctx, userID, conversationID)
	if errors.Is(err, ErrNotFound) {
		return nil, notFound()
	}
	if err != nil {
		return nil, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	if messages == nil {
		messages = []Message{}
	}
	return messages, nil
}

func (l *Live) AddUserMessage(ctx context.Context, userID, conversationID, body string) (Message, error) {
	body, err := cleanBody(body)
	if err != nil {
		return Message{}, err
	}
	message, err := l.store.AddMessage(ctx, userID, conversationID, "user", body, "", "")
	if errors.Is(err, ErrNotFound) {
		return Message{}, notFound()
	}
	if err != nil {
		return Message{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	if err := l.store.Touch(ctx, userID, conversationID, trimTitle(body)); err != nil {
		return Message{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	return message, nil
}

// Run is a finished model call and the assistant message it stored.
type Run struct {
	ID      string
	Status  string
	Message Message
}

// Reply checks the daily quota, calls the model, and stores the assistant message.
// The person's text is not copied into the system instruction.
func (l *Live) Reply(ctx context.Context, userID, conversationID string) (Run, error) {
	if err := requireUser(userID); err != nil {
		return Run{}, err
	}
	count, err := l.store.UsageSince(ctx, userID, l.now().Add(-24*time.Hour))
	if err != nil {
		return Run{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	if count >= dailyRunLimit {
		return Run{}, apperror.New(http.StatusTooManyRequests, "quota_exceeded", "the daily conversation limit is reached")
	}
	history, err := l.store.ListMessages(ctx, userID, conversationID)
	if errors.Is(err, ErrNotFound) {
		return Run{}, notFound()
	}
	if err != nil {
		return Run{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	if !hasUser(history) {
		return Run{}, apperror.New(http.StatusBadRequest, "invalid_body", "write a message before asking for a reply")
	}
	result, err := l.model.Complete(ctx, buildPrompt(history))
	if err != nil {
		return Run{}, err
	}
	runID := uuid.NewString()
	message, err := l.store.AddMessage(ctx, userID, conversationID, "assistant", result.Text, runID, result.Model)
	if err != nil {
		return Run{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	if err := l.store.Touch(ctx, userID, conversationID, ""); err != nil {
		return Run{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	if err := l.store.LogUsage(ctx, userID, "xai", result.Model, result.InputTokens, result.OutputTokens, ai.CostCents(result.InputTokens, result.OutputTokens)); err != nil {
		return Run{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	return Run{ID: runID, Status: "completed", Message: message}, nil
}

func (l *Live) RunMessage(ctx context.Context, userID, conversationID, runID string) (Message, error) {
	message, err := l.store.FindByRun(ctx, userID, conversationID, runID)
	if errors.Is(err, ErrNotFound) {
		return Message{}, notFound()
	}
	if err != nil {
		return Message{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	return message, nil
}

func requireUser(userID string) error {
	if strings.TrimSpace(userID) == "" {
		return apperror.New(http.StatusUnauthorized, "unauthenticated", "sign in to continue")
	}
	return nil
}

func notFound() error {
	return apperror.New(http.StatusNotFound, "not_found", "that conversation was not found")
}

func cleanBody(body string) (string, error) {
	body = strings.TrimSpace(body)
	if body == "" || utf8.RuneCountInString(body) > maxBodyRunes {
		return "", apperror.New(http.StatusBadRequest, "invalid_body", "write a message of 1 to 4000 characters")
	}
	return body, nil
}

func trimTitle(value string) string {
	value = strings.TrimSpace(value)
	runes := []rune(value)
	if len(runes) > 80 {
		return string(runes[:80])
	}
	return value
}

func hasUser(messages []Message) bool {
	for _, message := range messages {
		if message.Role == "user" && strings.TrimSpace(message.Body) != "" {
			return true
		}
	}
	return false
}
