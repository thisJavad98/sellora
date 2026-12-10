// Package config loads process configuration from the environment.
package config

import (
	"os"
	"strings"
)

const (
	// ServiceName is the public name returned by GET /api/v1/meta.
	ServiceName = "sellora-api"
	// Version is the phase 00 API version.
	Version = "0.1.0"
	// Phase identifies this milestone.
	Phase = "00"
)

// Config is the runtime configuration of one API or worker process.
type Config struct {
	HTTPAddr           string
	DatabaseURL        string
	RedisURL           string
	AppEnv             string
	LogLevel           string
	CORSAllowedOrigins []string
	XAIAPIKey          string
	XAIModel           string
	XAIBaseURL         string
}

// Load reads environment variables. Missing optional values use defaults.
// An empty DATABASE_URL is preserved so readiness can report that the
// database is not configured. Secrets are not logged by this package.
func Load() Config {
	return Config{
		HTTPAddr:           env("HTTP_ADDR", ":8080"),
		DatabaseURL:        strings.TrimSpace(os.Getenv("DATABASE_URL")),
		RedisURL:           strings.TrimSpace(os.Getenv("REDIS_URL")),
		AppEnv:             env("APP_ENV", "development"),
		LogLevel:           env("LOG_LEVEL", "info"),
		CORSAllowedOrigins: splitCSV(os.Getenv("CORS_ALLOWED_ORIGINS")),
		XAIAPIKey:          strings.TrimSpace(os.Getenv("XAI_API_KEY")),
		XAIModel:           env("XAI_MODEL", "grok-4.7"),
		XAIBaseURL:         env("XAI_BASE_URL", "https://api.x.ai/v1"),
	}
}

// WildcardCORS reports whether the allow-list contains the wildcard origin.
// A wildcard must never be combined with credentialed CORS.
func (c Config) WildcardCORS() bool {
	for _, origin := range c.CORSAllowedOrigins {
		if origin == "*" {
			return true
		}
	}
	return false
}

func env(key, fallback string) string {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return fallback
	}
	return value
}

func splitCSV(value string) []string {
	if strings.TrimSpace(value) == "" {
		return nil
	}
	parts := strings.Split(value, ",")
	out := make([]string, 0, len(parts))
	for _, part := range parts {
		part = strings.TrimSpace(part)
		if part == "" {
			continue
		}
		out = append(out, part)
	}
	return out
}
