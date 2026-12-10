// Package agents owns B2B sales-agent definitions, test runs, and publish
// state.
//
// An agent belongs to one organization. Phase 00 does not execute prompts,
// call a model, or publish a configuration. HTTP handlers return a typed
// not-implemented error. The package is separate from knowledge so a prompt
// and a document corpus can change on different life cycles.
package agents
