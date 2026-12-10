// Package analytics owns product and model usage facts used for reporting.
//
// The MVP entity is one AI usage record: provider, model, token counts, and
// cost in minor units. Phase 00 does not aggregate or bill from these rows.
// No HTTP route is registered. GET /api/v1/usage stays on billing until a
// read model exists.
package analytics
