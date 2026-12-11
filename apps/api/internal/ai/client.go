// Package ai calls the xAI Responses API. The API key stays in this process.
package ai

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"strings"
	"time"

	"github.com/sellora/api/internal/platform/apperror"
)

// Message is one turn. Role is system, user, or assistant.
type Message struct {
	Role string
	Body string
}

// Result is a completed model reply. Tokens are the provider's counts.
type Result struct {
	Text         string
	Model        string
	InputTokens  int
	OutputTokens int
}

// Client calls POST {base}/responses.
type Client struct {
	key   string
	model string
	base  string
	http  *http.Client
}

// New builds a client. An empty key fails at Complete, not at construction,
// so the process can still serve routes that do not call a model.
func New(key, model, baseURL string) *Client {
	model = strings.TrimSpace(model)
	if model == "" {
		model = "grok-4.7"
	}
	baseURL = strings.TrimRight(strings.TrimSpace(baseURL), "/")
	if baseURL == "" {
		baseURL = "https://api.x.ai/v1"
	}
	return &Client{
		key:   strings.TrimSpace(key),
		model: model,
		base:  baseURL,
		http:  &http.Client{Timeout: 150 * time.Second},
	}
}

type inputItem struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

type responseBody struct {
	Model      string `json:"model"`
	OutputText string `json:"output_text"`
	Output     []struct {
		Type    string `json:"type"`
		Content []struct {
			Type string `json:"type"`
			Text string `json:"text"`
		} `json:"content"`
		Text string `json:"text"`
	} `json:"output"`
	Usage struct {
		InputTokens  int `json:"input_tokens"`
		OutputTokens int `json:"output_tokens"`
	} `json:"usage"`
}

// Complete sends messages and returns the assistant text.
// System text and user text stay in separate input items.
func (c *Client) Complete(ctx context.Context, messages []Message) (Result, error) {
	if c == nil || c.key == "" {
		return Result{}, apperror.New(http.StatusServiceUnavailable, "model_not_configured", "the model key is not configured")
	}
	items := make([]inputItem, 0, len(messages))
	for _, message := range messages {
		role := strings.TrimSpace(message.Role)
		body := strings.TrimSpace(message.Body)
		if role == "" || body == "" {
			continue
		}
		items = append(items, inputItem{Role: role, Content: body})
	}
	if len(items) == 0 {
		return Result{}, apperror.New(http.StatusBadRequest, "invalid_body", "the conversation has no message to send")
	}
	payload, err := json.Marshal(map[string]any{
		"model": c.model,
		"input": items,
		"tools": []map[string]any{
			{"type": "web_search"},
		},
	})
	if err != nil {
		return Result{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.base+"/responses", bytes.NewReader(payload))
	if err != nil {
		return Result{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	req.Header.Set("Authorization", "Bearer "+c.key)
	req.Header.Set("Content-Type", "application/json")
	res, err := c.http.Do(req)
	if err != nil {
		slog.Error("xai request failed", "model", c.model, "error", err)
		return Result{}, apperror.New(http.StatusBadGateway, "model_unavailable", "the model did not answer")
	}
	defer res.Body.Close()
	raw, err := io.ReadAll(io.LimitReader(res.Body, 2<<20))
	if err != nil {
		slog.Error("xai response read failed", "model", c.model, "error", err)
		return Result{}, apperror.New(http.StatusBadGateway, "model_unavailable", "the model did not answer")
	}
	if res.StatusCode < 200 || res.StatusCode >= 300 {
		slog.Error("xai upstream error", "model", c.model, "status", res.StatusCode, "body", string(raw[:min(len(raw), 400)]))
		return Result{}, apperror.New(http.StatusBadGateway, "model_unavailable", "the model did not answer")
	}
	var parsed responseBody
	if err := json.Unmarshal(raw, &parsed); err != nil {
		return Result{}, apperror.New(http.StatusBadGateway, "model_unavailable", "the model did not answer")
	}
	text := strings.TrimSpace(parsed.OutputText)
	if text == "" {
		text = readOutput(parsed)
	}
	if text == "" {
		return Result{}, apperror.New(http.StatusBadGateway, "model_unavailable", "the model returned an empty reply")
	}
	model := parsed.Model
	if model == "" {
		model = c.model
	}
	return Result{
		Text:         text,
		Model:        model,
		InputTokens:  parsed.Usage.InputTokens,
		OutputTokens: parsed.Usage.OutputTokens,
	}, nil
}

func readOutput(parsed responseBody) string {
	var b strings.Builder
	for _, item := range parsed.Output {
		if item.Type != "" && item.Type != "message" {
			continue
		}
		if len(item.Content) > 0 {
			for _, part := range item.Content {
				if part.Type != "" && part.Type != "output_text" && part.Type != "text" {
					continue
				}
				if strings.TrimSpace(part.Text) == "" {
					continue
				}
				if b.Len() > 0 {
					b.WriteByte('\n')
				}
				b.WriteString(part.Text)
			}
			continue
		}
		if strings.TrimSpace(item.Text) != "" {
			if b.Len() > 0 {
				b.WriteByte('\n')
			}
			b.WriteString(item.Text)
		}
	}
	return strings.TrimSpace(b.String())
}

// CostCents converts token counts to US cents, rounded up.
// grok-4.7 is $2.00 / 1M input tokens and $6.00 / 1M output tokens.
func CostCents(inputTokens, outputTokens int) int64 {
	if inputTokens < 0 {
		inputTokens = 0
	}
	if outputTokens < 0 {
		outputTokens = 0
	}
	micro := int64(inputTokens)*200 + int64(outputTokens)*600
	cents := micro / 1_000_000
	if micro%1_000_000 != 0 {
		cents++
	}
	return cents
}

// ModelName returns the configured model id.
func (c *Client) ModelName() string {
	if c == nil || c.model == "" {
		return "grok-4.7"
	}
	return c.model
}
