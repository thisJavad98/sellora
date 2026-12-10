// Package migrations embeds the Goose SQL files used by cmd/migrate.
package migrations

import "embed"

// FS contains the versioned SQL migrations.
//
//go:embed *.sql
var FS embed.FS
