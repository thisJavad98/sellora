// Package apperror carries typed API errors. Domain code returns these
// values. HTTP adapters map them to the stable JSON error envelope.
// Phase 00 uses them for not-implemented product operations. They are not
// success responses.
package apperror

import "net/http"

// Error is a typed failure with an HTTP status and a stable machine code.
type Error struct {
	Code    string
	Message string
	Status  int
}

func (e *Error) Error() string {
	if e == nil {
		return ""
	}
	return e.Message
}

// NotImplemented reports that the operation exists in the contract and is
// intentionally not built. Callers must not treat this as success.
func NotImplemented(message string) *Error {
	return &Error{
		Code:    "not_implemented",
		Message: message,
		Status:  http.StatusNotImplemented,
	}
}

// New builds a typed error. Status 0 becomes 500 at the HTTP boundary.
func New(status int, code, message string) *Error {
	return &Error{Status: status, Code: code, Message: message}
}
