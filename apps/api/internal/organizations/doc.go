// Package organizations owns tenants, membership, invitations, and role assignment.
//
// A personal B2C user has no organization. B2B data is scoped by organization id.
// Phase 00 stores the role and permission catalog in PostgreSQL and does not
// enforce it. HTTP handlers return a typed not-implemented error.
package organizations
