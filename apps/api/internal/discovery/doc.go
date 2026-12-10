// Package discovery owns product search requests, result sets, and feedback.
//
// Search does not run in phase 00. The HTTP handlers return a typed
// not-implemented error and do not invent products, prices, or citations.
package discovery
