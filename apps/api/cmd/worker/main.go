package main

import (
	"context"
	"fmt"
	"log/slog"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/hibiken/asynq"

	"github.com/sellora/api/internal/jobs"
	"github.com/sellora/api/internal/platform/config"
	"github.com/sellora/api/internal/platform/logging"
	platformredis "github.com/sellora/api/internal/platform/redis"
)

func main() {
	cfg := config.Load()
	logger := logging.New(cfg.LogLevel)
	slog.SetDefault(logger)

	if cfg.RedisURL == "" {
		logger.Error("REDIS_URL is empty; worker cannot start without Redis")
		os.Exit(1)
	}

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	client, err := platformredis.NewClient(cfg.RedisURL)
	if err != nil {
		logger.Error("redis client init failed", "error", err)
		os.Exit(1)
	}
	pingCtx, cancel := context.WithTimeout(ctx, 3*time.Second)
	err = client.Ping(pingCtx).Err()
	cancel()
	_ = client.Close()
	if err != nil {
		logger.Error("redis ping failed", "error", err)
		os.Exit(1)
	}

	opt, err := asynq.ParseRedisURI(cfg.RedisURL)
	if err != nil {
		logger.Error("redis uri rejected by asynq", "error", err)
		os.Exit(1)
	}

	queues := map[string]int{}
	for _, name := range jobs.QueueNames() {
		queues[name] = 1
	}
	srv := asynq.NewServer(opt, asynq.Config{
		Concurrency: 2,
		Queues:      queues,
		Logger:      slogAdapter{logger},
	})

	mux := asynq.NewServeMux()
	// Handlers is empty. The loop is the registration point for later task
	// types. Phase 00 does not process jobs and does not fake a successful task.
	for taskType, handler := range jobs.Handlers {
		taskType, handler := taskType, handler
		mux.HandleFunc(taskType, func(ctx context.Context, task *asynq.Task) error {
			return handler(ctx, task.Payload())
		})
	}
	logger.Info("worker idle; no job handlers registered", "queues", jobs.QueueNames())

	errCh := make(chan error, 1)
	go func() {
		errCh <- srv.Run(mux)
	}()

	select {
	case <-ctx.Done():
		srv.Shutdown()
		if err := <-errCh; err != nil {
			logger.Error("worker stopped with error", "error", err)
			os.Exit(1)
		}
		logger.Info("worker stopped")
	case err := <-errCh:
		if err != nil {
			logger.Error("worker failed", "error", err)
			os.Exit(1)
		}
	}
}

type slogAdapter struct {
	logger *slog.Logger
}

func (s slogAdapter) Debug(args ...any) { s.logger.Debug(fmt.Sprint(args...)) }
func (s slogAdapter) Info(args ...any)  { s.logger.Info(fmt.Sprint(args...)) }
func (s slogAdapter) Warn(args ...any)  { s.logger.Warn(fmt.Sprint(args...)) }
func (s slogAdapter) Error(args ...any) { s.logger.Error(fmt.Sprint(args...)) }
func (s slogAdapter) Fatal(args ...any) {
	s.logger.Error(fmt.Sprint(args...))
	os.Exit(1)
}
