package main

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"log/slog"
	"os"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
	"github.com/pressly/goose/v3"

	"github.com/sellora/api/internal/platform/config"
	"github.com/sellora/api/internal/platform/logging"
	"github.com/sellora/api/migrations"
)

func main() {
	logger := logging.New(config.Load().LogLevel)
	slog.SetDefault(logger)
	if err := run(os.Args[1:]); err != nil {
		logger.Error("migration failed", "error", err)
		os.Exit(1)
	}
}

func run(args []string) error {
	command := "up"
	if len(args) > 1 {
		return errors.New("usage: migrate [up|down]")
	}
	if len(args) == 1 {
		command = args[0]
	}
	if command != "up" && command != "down" {
		return fmt.Errorf("unknown migrate command %q (use up or down)", command)
	}

	cfg := config.Load()
	if cfg.DatabaseURL == "" {
		return errors.New("DATABASE_URL is empty; refusing to run migrations")
	}

	db, err := sql.Open("pgx", cfg.DatabaseURL)
	if err != nil {
		return fmt.Errorf("open database: %w", err)
	}
	defer db.Close()

	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()
	if err := db.PingContext(ctx); err != nil {
		return fmt.Errorf("database ping failed: %w", err)
	}

	goose.SetBaseFS(migrations.FS)
	if err := goose.SetDialect("postgres"); err != nil {
		return fmt.Errorf("set goose dialect: %w", err)
	}

	switch command {
	case "up":
		if err := goose.Up(db, "."); err != nil {
			return err
		}
		slog.Info("migrations applied", "command", "up")
	case "down":
		if err := goose.Down(db, "."); err != nil {
			return err
		}
		slog.Info("migration rolled back", "command", "down")
	}
	return nil
}
