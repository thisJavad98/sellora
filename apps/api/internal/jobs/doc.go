// Package jobs names the background queues the worker will own.
//
// Phase 00 registers queue names and an empty handler map. It does not
// enqueue work and does not provide a handler that reports success.
package jobs
