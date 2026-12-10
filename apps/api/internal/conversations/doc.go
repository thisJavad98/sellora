// Package conversations owns buyer and agent chat threads, messages, citations,
// attachments, and feedback.
//
// A conversation always has a user. organization_id is set for a B2B tenant
// and left empty for a personal B2C thread. Phase 00 does not call a model
// and does not stream events. Run and cancel routes return a typed
// not-implemented error.
package conversations
