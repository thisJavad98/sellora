// Package http is the Chi HTTP boundary for the Sellora API.
package http

import (
	"context"
	"log/slog"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"

	"github.com/sellora/api/internal/agents"
	"github.com/sellora/api/internal/auth"
	"github.com/sellora/api/internal/billing"
	"github.com/sellora/api/internal/catalog"
	"github.com/sellora/api/internal/conversations"
	"github.com/sellora/api/internal/deals"
	"github.com/sellora/api/internal/discovery"
	"github.com/sellora/api/internal/instagram"
	"github.com/sellora/api/internal/knowledge"
	"github.com/sellora/api/internal/organizations"
	"github.com/sellora/api/internal/platform/config"
	"github.com/sellora/api/internal/platform/httpjson"
)

// CheckFunc pings one dependency. The HTTP layer does not import drivers.
type CheckFunc func(ctx context.Context) error

// Readiness reports whether required dependencies are configured and reachable.
// An empty DatabaseURL is a hard failure. Redis is checked only when RedisURL is set.
type Readiness struct {
	DatabaseURL  string
	RedisURL     string
	PingDatabase CheckFunc
	PingRedis    CheckFunc
}

// Check returns a public message and a detailed error. The message is safe
// to return to clients. The error may contain driver details and must be logged
// instead of written to the response.
func (r Readiness) Check(ctx context.Context) (string, error) {
	if strings.TrimSpace(r.DatabaseURL) == "" || r.PingDatabase == nil {
		return "database is not configured", errNotConfigured("database")
	}
	if err := r.PingDatabase(ctx); err != nil {
		return "database is unavailable", err
	}
	if strings.TrimSpace(r.RedisURL) == "" {
		return "", nil
	}
	if r.PingRedis == nil {
		return "redis is unavailable", errNotConfigured("redis")
	}
	if err := r.PingRedis(ctx); err != nil {
		return "redis is unavailable", err
	}
	return "", nil
}

type configError string

func (e configError) Error() string { return string(e) }

func errNotConfigured(name string) error {
	return configError(name + " is not configured")
}

// Deps wires the router. Logger may be nil.
type Deps struct {
	Config        Config
	Logger        *slog.Logger
	Ready         Readiness
	Auth          *auth.Live
	Conversations *conversations.Handler
	// Deals compares public shop prices. Nil uses the public Torob reader.
	Deals *deals.Service
}

// Config is the HTTP-facing subset of process configuration.
type Config struct {
	CORSAllowedOrigins []string
}

// FromConfig copies HTTP-relevant fields.
func FromConfig(cfg config.Config) Config {
	return Config{CORSAllowedOrigins: cfg.CORSAllowedOrigins}
}

// NewRouter builds the phase 00 API. Product routes are registered and return
// 501. /healthz does not check dependencies.
func NewRouter(d Deps) http.Handler {
	logger := d.Logger
	if logger == nil {
		logger = slog.Default()
	}

	r := chi.NewRouter()
	r.Use(middleware.RequestID)
	r.Use(middleware.RealIP)
	r.Use(accessLog(logger))
	r.Use(recoverer(logger))
	r.Use(newCORSPolicy(d.Config.CORSAllowedOrigins).middleware())

	r.NotFound(func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteError(w, http.StatusNotFound, "not_found", "resource not found")
	})
	r.MethodNotAllowed(func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteError(w, http.StatusMethodNotAllowed, "method_not_allowed", "method not allowed")
	})

	r.Get("/healthz", healthz)
	r.Get("/readyz", readyz(logger, d.Ready))
	r.Route("/api/v1", func(r chi.Router) {
		r.Get("/meta", meta)
		auth.RegisterRoutes(r, d.Auth)
		organizations.RegisterRoutes(r)
		conversations.RegisterRoutes(r, d.Conversations)
		discovery.RegisterRoutes(r)
		catalog.RegisterRoutes(r)
		torob := deals.NewTorob(nil)
		dealSvc := d.Deals
		if dealSvc == nil {
			dealSvc = deals.NewService(torob)
		}
		deals.RegisterRoutes(r, dealSvc)
		deals.RegisterShowcase(r, torob)
		instagram.RegisterRoutes(r)
		agents.RegisterRoutes(r)
		knowledge.RegisterRoutes(r)
		billing.RegisterRoutes(r)
	})
	return r
}

type statusBody struct {
	Status string `json:"status"`
}

type metaBody struct {
	Name    string `json:"name"`
	Version string `json:"version"`
	Phase   string `json:"phase"`
}

func healthz(w http.ResponseWriter, r *http.Request) {
	httpjson.WriteJSON(w, http.StatusOK, statusBody{Status: "ok"})
}

func readyz(logger *slog.Logger, ready Readiness) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)
		defer cancel()
		message, err := ready.Check(ctx)
		if err != nil {
			logger.Error("readiness check failed",
				"error", err,
				"request_id", middleware.GetReqID(r.Context()),
			)
			httpjson.WriteError(w, http.StatusServiceUnavailable, "not_ready", message)
			return
		}
		httpjson.WriteJSON(w, http.StatusOK, statusBody{Status: "ok"})
	}
}

func meta(w http.ResponseWriter, r *http.Request) {
	httpjson.WriteJSON(w, http.StatusOK, metaBody{
		Name:    config.ServiceName,
		Version: config.Version,
		Phase:   config.Phase,
	})
}

// NewServer applies timeouts. The write timeout covers a model call and the
// short event stream that follows it.
func NewServer(addr string, handler http.Handler) *http.Server {
	return &http.Server{
		Addr:              addr,
		Handler:           handler,
		ReadTimeout:       10 * time.Second,
		ReadHeaderTimeout: 5 * time.Second,
		WriteTimeout:      180 * time.Second,
		IdleTimeout:       120 * time.Second,
		MaxHeaderBytes:    1 << 20,
	}
}
