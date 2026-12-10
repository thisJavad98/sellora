// Package admin owns operator actions and the audit log.
//
// Phase 00 does not expose an admin HTTP API and does not write audit rows.
// Authorization for operator actions is not implemented. The audit table is
// created so later writes have a place to land.
package admin
