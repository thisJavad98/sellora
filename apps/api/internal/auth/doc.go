// Package auth owns credentials, sessions, and the authentication HTTP boundary.
//
// The MVP entity is a server-side session identified by a hash of the cookie
// token. Phase 00 exposes the service and repository interfaces only. HTTP
// handlers return a typed not-implemented error. They do not issue cookies,
// accept passwords, or report a successful login.
package auth
