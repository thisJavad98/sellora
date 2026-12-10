package config

import "testing"

func TestLoadDefaults(t *testing.T) {
	t.Setenv("HTTP_ADDR", "")
	t.Setenv("DATABASE_URL", "")
	t.Setenv("REDIS_URL", "")
	t.Setenv("APP_ENV", "")
	t.Setenv("LOG_LEVEL", "")
	t.Setenv("CORS_ALLOWED_ORIGINS", "")

	cfg := Load()
	if cfg.HTTPAddr != ":8080" {
		t.Fatalf("HTTP_ADDR = %q", cfg.HTTPAddr)
	}
	if cfg.AppEnv != "development" {
		t.Fatalf("APP_ENV = %q", cfg.AppEnv)
	}
	if cfg.LogLevel != "info" {
		t.Fatalf("LOG_LEVEL = %q", cfg.LogLevel)
	}
	if cfg.DatabaseURL != "" || cfg.RedisURL != "" {
		t.Fatal("empty dependency URLs must stay empty")
	}
	if len(cfg.CORSAllowedOrigins) != 0 {
		t.Fatalf("origins = %#v", cfg.CORSAllowedOrigins)
	}
}

func TestLoadCORSList(t *testing.T) {
	t.Setenv("CORS_ALLOWED_ORIGINS", " http://localhost:3000, ,https://app.example ")
	cfg := Load()
	if len(cfg.CORSAllowedOrigins) != 2 {
		t.Fatalf("origins = %#v", cfg.CORSAllowedOrigins)
	}
	if cfg.CORSAllowedOrigins[0] != "http://localhost:3000" || cfg.CORSAllowedOrigins[1] != "https://app.example" {
		t.Fatalf("origins = %#v", cfg.CORSAllowedOrigins)
	}
	if cfg.WildcardCORS() {
		t.Fatal("explicit origins are not a wildcard")
	}
}

func TestWildcardCORS(t *testing.T) {
	cfg := Config{CORSAllowedOrigins: []string{"*"}}
	if !cfg.WildcardCORS() {
		t.Fatal("expected wildcard")
	}
}
