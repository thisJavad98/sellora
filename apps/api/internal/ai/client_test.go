package ai

import (
	"context"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestCompleteSendsSeparatedMessages(t *testing.T) {
	var gotAuth, gotBody string
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotAuth = r.Header.Get("Authorization")
		raw, _ := io.ReadAll(r.Body)
		gotBody = string(raw)
		if r.URL.Path != "/responses" {
			t.Errorf("path %s", r.URL.Path)
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"model":"grok-4.7","output_text":"A wool coat, once a source is read.","usage":{"input_tokens":20,"output_tokens":8}}`))
	}))
	defer server.Close()

	client := New("test-key", "grok-4.7", server.URL)
	client.http = server.Client()
	result, err := client.Complete(context.Background(), []Message{
		{Role: "system", Body: "Do not invent a price."},
		{Role: "user", Body: "A wool coat for rain."},
	})
	if err != nil {
		t.Fatal(err)
	}
	if result.Text != "A wool coat, once a source is read." || result.InputTokens != 20 || result.OutputTokens != 8 {
		t.Fatalf("result %#v", result)
	}
	if gotAuth != "Bearer test-key" {
		t.Fatalf("auth %q", gotAuth)
	}
	if !strings.Contains(gotBody, `"role":"system"`) || !strings.Contains(gotBody, `"role":"user"`) {
		t.Fatalf("body %s", gotBody)
	}
	if strings.Contains(gotBody, "A wool coat for rain.") && strings.Count(gotBody, "A wool coat for rain.") != 1 {
		t.Fatalf("user text repeated: %s", gotBody)
	}
}

func TestCompleteWithoutKey(t *testing.T) {
	client := New("", "grok-4.7", "https://api.x.ai/v1")
	_, err := client.Complete(context.Background(), []Message{{Role: "user", Body: "hello"}})
	if err == nil || !strings.Contains(err.Error(), "not configured") {
		t.Fatalf("err %v", err)
	}
}

func TestCostCentsRoundsUp(t *testing.T) {
	if got := CostCents(1, 1); got != 1 {
		t.Fatalf("small call = %d", got)
	}
	if got := CostCents(1_000_000, 0); got != 200 {
		t.Fatalf("1M input = %d", got)
	}
}
