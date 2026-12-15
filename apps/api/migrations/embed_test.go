package migrations

import (
	"io/fs"
	"strings"
	"testing"

	"github.com/pressly/goose/v3"
)

func TestMigrationFiles(t *testing.T) {
	want := []string{
		"00001_extensions.sql",
		"00002_identity.sql",
		"00003_organizations.sql",
		"00004_conversations.sql",
		"00005_catalog.sql",
		"00006_audit.sql",
		"00007_locale_fa.sql",
	}
	for _, name := range want {
		body, err := FS.ReadFile(name)
		if err != nil {
			t.Fatalf("read %s: %v", name, err)
		}
		text := string(body)
		if !strings.Contains(text, "-- +goose Up") || !strings.Contains(text, "-- +goose Down") {
			t.Fatalf("%s must contain goose up and down sections", name)
		}
		if strings.Contains(strings.ToLower(text), "enable row level security") {
			t.Fatalf("%s enables row level security; phase 00 must not pretend RLS is active", name)
		}
	}

	goose.SetBaseFS(FS)
	t.Cleanup(func() { goose.SetBaseFS(nil) })
	collected, err := goose.CollectMigrations(".", 0, int64(1<<62)-1)
	if err != nil {
		t.Fatalf("collect migrations: %v", err)
	}
	if len(collected) != len(want) {
		t.Fatalf("collected %d migrations, want %d", len(collected), len(want))
	}
}

func TestTenantMigrationsDocumentRLS(t *testing.T) {
	entries, err := fs.ReadDir(FS, ".")
	if err != nil {
		t.Fatal(err)
	}
	const phrase = "Row Level Security is the next step and is not enabled."
	for _, entry := range entries {
		if entry.Name() == "00001_extensions.sql" {
			continue
		}
		body, err := FS.ReadFile(entry.Name())
		if err != nil {
			t.Fatal(err)
		}
		if !strings.Contains(string(body), phrase) {
			t.Fatalf("%s missing RLS documentation phrase", entry.Name())
		}
	}
}
