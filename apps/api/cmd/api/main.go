package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/sellora/api/internal/ai"
	"github.com/sellora/api/internal/auth"
	"github.com/sellora/api/internal/conversations"
	"github.com/sellora/api/internal/platform/config"
	apihttp "github.com/sellora/api/internal/platform/http"
	"github.com/sellora/api/internal/platform/logging"
	"github.com/sellora/api/internal/platform/postgres"
	platformredis "github.com/sellora/api/internal/platform/redis"
)

func main() {
	os.Exit(run())
}

func run() int {
	cfg := config.Load()
	logger := logging.New(cfg.LogLevel)
	slog.SetDefault(logger)

	logger.Info("configuration loaded",
		"service", config.ServiceName,
		"version", config.Version,
		"phase", config.Phase,
		"http_addr", cfg.HTTPAddr,
		"app_env", cfg.AppEnv,
		"database_configured", cfg.DatabaseURL != "",
		"redis_configured", cfg.RedisURL != "",
		"model_configured", cfg.XAIAPIKey != "",
		"model", cfg.XAIModel,
	)
	if cfg.WildcardCORS() {
		logger.Warn("CORS_ALLOWED_ORIGINS contains *; credentialed CORS is disabled")
	}

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	ready := apihttp.Readiness{
		DatabaseURL: cfg.DatabaseURL,
		RedisURL:    cfg.RedisURL,
	}

	var pool *pgxpool.Pool
	if cfg.DatabaseURL != "" {
		opened, err := postgres.NewPool(ctx, cfg.DatabaseURL)
		if err != nil {
			logger.Error("database pool init failed", "error", err)
			ready.PingDatabase = func(context.Context) error { return err }
		} else {
			pool = opened
			defer pool.Close()
			ready.PingDatabase = func(ctx context.Context) error {
				return pool.Ping(ctx)
			}
		}
	}

	deps := apihttp.Deps{
		Config: apihttp.FromConfig(cfg),
		Logger: logger,
		Ready:  ready,
	}
	if pool != nil {
		accounts := auth.NewLive(auth.NewPG(pool), cfg.AppEnv != "development" && cfg.AppEnv != "test")
		deps.Auth = accounts
		deps.Conversations = conversations.NewHandler(
			conversations.NewLive(conversations.NewPG(pool), ai.New(cfg.XAIAPIKey, cfg.XAIModel, cfg.XAIBaseURL)),
			accounts.UserID,
		)
	}

	if cfg.RedisURL != "" {
		client, err := platformredis.NewClient(cfg.RedisURL)
		if err != nil {
			logger.Error("redis client init failed", "error", err)
			ready.PingRedis = func(context.Context) error { return err }
		} else {
			defer client.Close()
			ready.PingRedis = func(ctx context.Context) error {
				return client.Ping(ctx).Err()
			}
		}
	}

	srv := apihttp.NewServer(cfg.HTTPAddr, apihttp.NewRouter(deps))

	errCh := make(chan error, 1)
	go func() {
		logger.Info("api listening", "addr", cfg.HTTPAddr)
		errCh <- srv.ListenAndServe()
	}()

	select {
	case <-ctx.Done():
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		if err := srv.Shutdown(shutdownCtx); err != nil {
			logger.Error("shutdown failed", "error", err)
			return 1
		}
		logger.Info("api stopped")
		return 0
	case err := <-errCh:
		if err != nil && !errors.Is(err, http.ErrServerClosed) {
			logger.Error("server failed", "error", err)
			return 1
		}
		return 0
	}
}
