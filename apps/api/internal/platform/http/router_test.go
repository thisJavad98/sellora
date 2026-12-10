package http_test

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/sellora/api/internal/platform/config"
	apihttp "github.com/sellora/api/internal/platform/http"
)

func testHandler(ready apihttp.Readiness, origins []string) http.Handler {
	logger := slog.New(slog.NewJSONHandler(io.Discard, nil))
	return apihttp.NewRouter(apihttp.Deps{
		Config: apihttp.Config{CORSAllowedOrigins: origins},
		Logger: logger,
		Ready:  ready,
	})
}

type errorEnvelope struct {
	Error struct {
		Code    string `json:"code"`
		Message string `json:"message"`
	} `json:"error"`
}

func TestHTTPContract(t *testing.T) {
	handler := testHandler(apihttp.Readiness{}, nil)

	tests := []struct {
		name        string
		method      string
		path        string
		wantStatus  int
		wantCode    string
		wantMessage string
	}{
		{name: "health", method: http.MethodGet, path: "/healthz", wantStatus: http.StatusOK},
		{name: "ready unconfigured", method: http.MethodGet, path: "/readyz", wantStatus: http.StatusServiceUnavailable, wantCode: "not_ready", wantMessage: "database is not configured"},
		{name: "meta", method: http.MethodGet, path: "/api/v1/meta", wantStatus: http.StatusOK},
		{name: "unknown", method: http.MethodGet, path: "/api/v1/does-not-exist", wantStatus: http.StatusNotFound, wantCode: "not_found"},

		{name: "register", method: http.MethodPost, path: "/api/v1/auth/register", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "registration is not implemented"},
		{name: "login", method: http.MethodPost, path: "/api/v1/auth/login", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "login is not implemented"},
		{name: "logout", method: http.MethodPost, path: "/api/v1/auth/logout", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "logout is not implemented"},
		{name: "refresh", method: http.MethodPost, path: "/api/v1/auth/refresh", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "session refresh is not implemented"},
		{name: "me", method: http.MethodGet, path: "/api/v1/auth/me", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "current user lookup is not implemented"},

		{name: "create org", method: http.MethodPost, path: "/api/v1/organizations", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "creating an organization is not implemented"},
		{name: "list org", method: http.MethodGet, path: "/api/v1/organizations", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "listing organizations is not implemented"},
		{name: "get org", method: http.MethodGet, path: "/api/v1/organizations/org_1", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "fetching an organization is not implemented"},
		{name: "patch org", method: http.MethodPatch, path: "/api/v1/organizations/org_1", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "updating an organization is not implemented"},
		{name: "invite", method: http.MethodPost, path: "/api/v1/organizations/org_1/invitations", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "organization invitations are not implemented"},

		{name: "create conversation", method: http.MethodPost, path: "/api/v1/conversations", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "creating a conversation is not implemented"},
		{name: "list conversations", method: http.MethodGet, path: "/api/v1/conversations", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "listing conversations is not implemented"},
		{name: "get conversation", method: http.MethodGet, path: "/api/v1/conversations/c1", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "fetching a conversation is not implemented"},
		{name: "delete conversation", method: http.MethodDelete, path: "/api/v1/conversations/c1", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "deleting a conversation is not implemented"},
		{name: "list messages", method: http.MethodGet, path: "/api/v1/conversations/c1/messages", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "listing messages is not implemented"},
		{name: "create message", method: http.MethodPost, path: "/api/v1/conversations/c1/messages", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "creating a message is not implemented"},
		{name: "start run", method: http.MethodPost, path: "/api/v1/conversations/c1/runs", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "starting a conversation run is not implemented"},
		{name: "run events", method: http.MethodGet, path: "/api/v1/conversations/c1/runs/r1/events", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "conversation run events are not implemented"},
		{name: "cancel run", method: http.MethodPost, path: "/api/v1/conversations/c1/runs/r1/cancel", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "cancelling a conversation run is not implemented"},

		{name: "search", method: http.MethodPost, path: "/api/v1/search", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "search is not implemented"},
		{name: "get search", method: http.MethodGet, path: "/api/v1/search/s1", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "fetching a search is not implemented"},
		{name: "search results", method: http.MethodGet, path: "/api/v1/search/s1/results", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "search results are not implemented"},
		{name: "search feedback", method: http.MethodPost, path: "/api/v1/search/s1/feedback", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "search feedback is not implemented"},

		{name: "list products", method: http.MethodGet, path: "/api/v1/products", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "listing products is not implemented"},
		{name: "create product", method: http.MethodPost, path: "/api/v1/products", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "creating a product is not implemented"},
		{name: "import products", method: http.MethodPost, path: "/api/v1/products/import", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "product import is not implemented"},
		{name: "compare products", method: http.MethodPost, path: "/api/v1/products/compare", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "product comparison is not implemented"},
		{name: "get product", method: http.MethodGet, path: "/api/v1/products/p1", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "fetching a product is not implemented"},
		{name: "patch product", method: http.MethodPatch, path: "/api/v1/products/p1", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "updating a product is not implemented"},
		{name: "save product", method: http.MethodPost, path: "/api/v1/products/p1/save", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "saving a product is not implemented"},
		{name: "unsave product", method: http.MethodDelete, path: "/api/v1/products/p1/save", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "removing a saved product is not implemented"},

		{name: "instagram status", method: http.MethodGet, path: "/api/v1/integrations/instagram/status", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "instagram connection status is not implemented"},
		{name: "instagram connect", method: http.MethodPost, path: "/api/v1/integrations/instagram/connect", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "instagram connect is not implemented"},
		{name: "instagram callback", method: http.MethodGet, path: "/api/v1/integrations/instagram/callback", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "instagram callback is not implemented"},
		{name: "instagram disconnect", method: http.MethodDelete, path: "/api/v1/integrations/instagram", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "instagram disconnect is not implemented"},
		{name: "reel import", method: http.MethodPost, path: "/api/v1/instagram/reels/import", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "instagram reel import is not implemented"},
		{name: "get reel", method: http.MethodGet, path: "/api/v1/instagram/reels/reel_1", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "fetching an instagram reel is not implemented"},
		{name: "instagram search", method: http.MethodPost, path: "/api/v1/instagram/search", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "instagram search is not implemented"},

		{name: "create agent", method: http.MethodPost, path: "/api/v1/agents", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "creating an agent is not implemented"},
		{name: "list agents", method: http.MethodGet, path: "/api/v1/agents", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "listing agents is not implemented"},
		{name: "get agent", method: http.MethodGet, path: "/api/v1/agents/a1", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "fetching an agent is not implemented"},
		{name: "patch agent", method: http.MethodPatch, path: "/api/v1/agents/a1", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "updating an agent is not implemented"},
		{name: "test agent", method: http.MethodPost, path: "/api/v1/agents/a1/test", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "agent test runs are not implemented"},
		{name: "publish agent", method: http.MethodPost, path: "/api/v1/agents/a1/publish", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "publishing an agent is not implemented"},

		{name: "create knowledge base", method: http.MethodPost, path: "/api/v1/knowledge-bases", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "creating a knowledge base is not implemented"},
		{name: "list knowledge bases", method: http.MethodGet, path: "/api/v1/knowledge-bases", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "listing knowledge bases is not implemented"},
		{name: "add document", method: http.MethodPost, path: "/api/v1/knowledge-bases/kb1/documents", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "adding a knowledge document is not implemented"},
		{name: "add website", method: http.MethodPost, path: "/api/v1/knowledge-bases/kb1/websites", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "adding a knowledge website is not implemented"},
		{name: "list documents", method: http.MethodGet, path: "/api/v1/knowledge-bases/kb1/documents", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "listing knowledge documents is not implemented"},

		{name: "plans", method: http.MethodGet, path: "/api/v1/plans", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "listing plans is not implemented"},
		{name: "current subscription", method: http.MethodGet, path: "/api/v1/subscriptions/current", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "current subscription lookup is not implemented"},
		{name: "subscribe", method: http.MethodPost, path: "/api/v1/subscriptions", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "creating a subscription is not implemented"},
		{name: "usage", method: http.MethodGet, path: "/api/v1/usage", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "usage lookup is not implemented"},
		{name: "invoices", method: http.MethodGet, path: "/api/v1/invoices", wantStatus: http.StatusNotImplemented, wantCode: "not_implemented", wantMessage: "listing invoices is not implemented"},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			req := httptest.NewRequest(tc.method, tc.path, nil)
			rec := httptest.NewRecorder()
			handler.ServeHTTP(rec, req)

			if rec.Code != tc.wantStatus {
				t.Fatalf("status = %d, want %d, body %s", rec.Code, tc.wantStatus, rec.Body.String())
			}
			if rec.Header().Get("X-Request-Id") == "" {
				t.Fatal("missing X-Request-Id")
			}
			if ct := rec.Header().Get("Content-Type"); ct != "application/json" {
				t.Fatalf("content-type = %q", ct)
			}

			switch tc.path {
			case "/healthz":
				var body struct {
					Status string `json:"status"`
				}
				if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
					t.Fatal(err)
				}
				if body.Status != "ok" {
					t.Fatalf("status body = %#v", body)
				}
			case "/api/v1/meta":
				var body struct {
					Name    string `json:"name"`
					Version string `json:"version"`
					Phase   string `json:"phase"`
				}
				if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
					t.Fatal(err)
				}
				if body.Name != config.ServiceName || body.Version != config.Version || body.Phase != config.Phase {
					t.Fatalf("meta = %#v", body)
				}
			default:
				var body errorEnvelope
				if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
					t.Fatal(err)
				}
				if body.Error.Code != tc.wantCode {
					t.Fatalf("code = %q, want %q", body.Error.Code, tc.wantCode)
				}
				if body.Error.Message == "" {
					t.Fatal("empty error message")
				}
				if tc.wantMessage != "" && body.Error.Message != tc.wantMessage {
					t.Fatalf("message = %q, want %q", body.Error.Message, tc.wantMessage)
				}
			}
		})
	}
}

func TestHealthIgnoresDependencies(t *testing.T) {
	handler := testHandler(apihttp.Readiness{
		DatabaseURL: "postgres://sellora:sellora@127.0.0.1:1/sellora",
		PingDatabase: func(context.Context) error {
			return errors.New("database down")
		},
	}, nil)
	req := httptest.NewRequest(http.MethodGet, "/healthz", nil)
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d", rec.Code)
	}
}

func TestReadyzDependencyFailures(t *testing.T) {
	tests := []struct {
		name    string
		ready   apihttp.Readiness
		message string
	}{
		{
			name: "database down",
			ready: apihttp.Readiness{
				DatabaseURL: "postgres://sellora:sellora@127.0.0.1:1/sellora",
				PingDatabase: func(context.Context) error {
					return errors.New("connection refused")
				},
			},
			message: "database is unavailable",
		},
		{
			name: "redis down",
			ready: apihttp.Readiness{
				DatabaseURL: "postgres://sellora:sellora@127.0.0.1:1/sellora",
				RedisURL:    "redis://127.0.0.1:1/0",
				PingDatabase: func(context.Context) error {
					return nil
				},
				PingRedis: func(context.Context) error {
					return errors.New("connection refused")
				},
			},
			message: "redis is unavailable",
		},
		{
			name: "database only",
			ready: apihttp.Readiness{
				DatabaseURL: "postgres://sellora:sellora@127.0.0.1:1/sellora",
				PingDatabase: func(context.Context) error {
					return nil
				},
			},
		},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			handler := testHandler(tc.ready, nil)
			req := httptest.NewRequest(http.MethodGet, "/readyz", nil)
			rec := httptest.NewRecorder()
			handler.ServeHTTP(rec, req)
			if tc.message == "" {
				if rec.Code != http.StatusOK {
					t.Fatalf("status = %d body %s", rec.Code, rec.Body.String())
				}
				return
			}
			if rec.Code != http.StatusServiceUnavailable {
				t.Fatalf("status = %d", rec.Code)
			}
			var body errorEnvelope
			if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
				t.Fatal(err)
			}
			if body.Error.Code != "not_ready" || body.Error.Message != tc.message {
				t.Fatalf("body = %#v", body)
			}
			if strings.Contains(rec.Body.String(), "postgres://") || strings.Contains(rec.Body.String(), "redis://") {
				t.Fatalf("response leaked a DSN: %s", rec.Body.String())
			}
		})
	}
}

func TestCORS(t *testing.T) {
	t.Run("explicit origin allows credentials", func(t *testing.T) {
		handler := testHandler(apihttp.Readiness{}, []string{"http://localhost:3000"})
		req := httptest.NewRequest(http.MethodGet, "/healthz", nil)
		req.Header.Set("Origin", "http://localhost:3000")
		rec := httptest.NewRecorder()
		handler.ServeHTTP(rec, req)
		if rec.Header().Get("Access-Control-Allow-Origin") != "http://localhost:3000" {
			t.Fatalf("origin = %q", rec.Header().Get("Access-Control-Allow-Origin"))
		}
		if rec.Header().Get("Access-Control-Allow-Credentials") != "true" {
			t.Fatal("expected credentials for an explicit origin")
		}
	})

	t.Run("wildcard does not allow credentials", func(t *testing.T) {
		handler := testHandler(apihttp.Readiness{}, []string{"*"})
		req := httptest.NewRequest(http.MethodOptions, "/api/v1/auth/login", nil)
		req.Header.Set("Origin", "https://evil.example")
		rec := httptest.NewRecorder()
		handler.ServeHTTP(rec, req)
		if rec.Code != http.StatusNoContent {
			t.Fatalf("status = %d", rec.Code)
		}
		if rec.Header().Get("Access-Control-Allow-Origin") != "*" {
			t.Fatalf("origin = %q", rec.Header().Get("Access-Control-Allow-Origin"))
		}
		if rec.Header().Get("Access-Control-Allow-Credentials") != "" {
			t.Fatal("wildcard must not set credentialed CORS")
		}
	})

	t.Run("unlisted origin is not reflected", func(t *testing.T) {
		handler := testHandler(apihttp.Readiness{}, []string{"http://localhost:3000"})
		req := httptest.NewRequest(http.MethodGet, "/healthz", nil)
		req.Header.Set("Origin", "https://evil.example")
		rec := httptest.NewRecorder()
		handler.ServeHTTP(rec, req)
		if rec.Header().Get("Access-Control-Allow-Origin") != "" {
			t.Fatalf("reflected origin %q", rec.Header().Get("Access-Control-Allow-Origin"))
		}
		if rec.Header().Get("Access-Control-Allow-Credentials") != "" {
			t.Fatal("credentials set for a rejected origin")
		}
	})
}

func TestServerTimeouts(t *testing.T) {
	srv := apihttp.NewServer(":8080", http.NewServeMux())
	if srv.ReadTimeout == 0 || srv.ReadHeaderTimeout == 0 || srv.WriteTimeout == 0 || srv.IdleTimeout == 0 {
		t.Fatalf("timeouts must be set: %#v", srv)
	}
}
