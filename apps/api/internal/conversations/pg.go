package conversations

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// PG is the PostgreSQL conversation store.
type PG struct {
	pool *pgxpool.Pool
}

// NewPG returns a store backed by pool.
func NewPG(pool *pgxpool.Pool) *PG {
	return &PG{pool: pool}
}

func (p *PG) Create(ctx context.Context, userID, title string) (Record, error) {
	var record Record
	err := p.pool.QueryRow(ctx, `
		INSERT INTO conversations (user_id, title)
		VALUES ($1::uuid, $2)
		RETURNING id::text, user_id::text, title, status
	`, userID, title).Scan(&record.ID, &record.UserID, &record.Title, &record.Status)
	return record, err
}

func (p *PG) List(ctx context.Context, userID string) ([]Record, error) {
	rows, err := p.pool.Query(ctx, `
		SELECT id::text, user_id::text, title, status
		FROM conversations
		WHERE user_id = $1::uuid AND organization_id IS NULL
		ORDER BY updated_at DESC
		LIMIT 50
	`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Record{}
	for rows.Next() {
		var record Record
		if err := rows.Scan(&record.ID, &record.UserID, &record.Title, &record.Status); err != nil {
			return nil, err
		}
		out = append(out, record)
	}
	return out, rows.Err()
}

func (p *PG) Get(ctx context.Context, userID, id string) (Record, error) {
	var record Record
	err := p.pool.QueryRow(ctx, `
		SELECT id::text, user_id::text, title, status
		FROM conversations
		WHERE id = $1::uuid AND user_id = $2::uuid AND organization_id IS NULL
	`, id, userID).Scan(&record.ID, &record.UserID, &record.Title, &record.Status)
	if errors.Is(err, pgx.ErrNoRows) {
		return Record{}, ErrNotFound
	}
	return record, err
}

func (p *PG) Delete(ctx context.Context, userID, id string) error {
	tag, err := p.pool.Exec(ctx, `
		DELETE FROM conversations
		WHERE id = $1::uuid AND user_id = $2::uuid AND organization_id IS NULL
	`, id, userID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

func (p *PG) ListMessages(ctx context.Context, userID, conversationID string) ([]Message, error) {
	if _, err := p.Get(ctx, userID, conversationID); err != nil {
		return nil, err
	}
	rows, err := p.pool.Query(ctx, `
		SELECT id::text, role, body
		FROM messages
		WHERE conversation_id = $1::uuid AND role IN ('user', 'assistant')
		ORDER BY created_at ASC
	`, conversationID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Message{}
	for rows.Next() {
		var message Message
		if err := rows.Scan(&message.ID, &message.Role, &message.Body); err != nil {
			return nil, err
		}
		out = append(out, message)
	}
	return out, rows.Err()
}

func (p *PG) AddMessage(ctx context.Context, userID, conversationID, role, body, runID, model string) (Message, error) {
	var message Message
	err := p.pool.QueryRow(ctx, `
		INSERT INTO messages (conversation_id, user_id, role, body, metadata)
		SELECT c.id, c.user_id, $3, $4,
		       jsonb_strip_nulls(jsonb_build_object('run_id', NULLIF($5, ''), 'model', NULLIF($6, '')))
		FROM conversations c
		WHERE c.id = $1::uuid AND c.user_id = $2::uuid AND c.organization_id IS NULL
		RETURNING id::text, role, body
	`, conversationID, userID, role, body, runID, model).Scan(&message.ID, &message.Role, &message.Body)
	if errors.Is(err, pgx.ErrNoRows) {
		return Message{}, ErrNotFound
	}
	return message, err
}

func (p *PG) Touch(ctx context.Context, userID, conversationID, title string) error {
	_, err := p.pool.Exec(ctx, `
		UPDATE conversations
		SET updated_at = now(),
		    title = CASE WHEN title = '' AND $3 <> '' THEN $3 ELSE title END
		WHERE id = $1::uuid AND user_id = $2::uuid AND organization_id IS NULL
	`, conversationID, userID, title)
	return err
}

func (p *PG) UsageSince(ctx context.Context, userID string, since time.Time) (int, error) {
	var count int
	err := p.pool.QueryRow(ctx, `
		SELECT count(*)
		FROM ai_usage_logs
		WHERE user_id = $1::uuid AND created_at > $2
	`, userID, since).Scan(&count)
	return count, err
}

func (p *PG) LogUsage(ctx context.Context, userID, provider, model string, inputTokens, outputTokens int, costMinor int64) error {
	_, err := p.pool.Exec(ctx, `
		INSERT INTO ai_usage_logs (user_id, provider, model, input_tokens, output_tokens, cost_minor, currency)
		VALUES ($1::uuid, $2, $3, $4, $5, $6, 'USD')
	`, userID, provider, model, inputTokens, outputTokens, costMinor)
	return err
}

func (p *PG) FindByRun(ctx context.Context, userID, conversationID, runID string) (Message, error) {
	var message Message
	err := p.pool.QueryRow(ctx, `
		SELECT m.id::text, m.role, m.body
		FROM messages m
		JOIN conversations c ON c.id = m.conversation_id
		WHERE c.id = $1::uuid AND c.user_id = $2::uuid AND c.organization_id IS NULL
		  AND m.metadata->>'run_id' = $3
	`, conversationID, userID, runID).Scan(&message.ID, &message.Role, &message.Body)
	if errors.Is(err, pgx.ErrNoRows) {
		return Message{}, ErrNotFound
	}
	return message, err
}
