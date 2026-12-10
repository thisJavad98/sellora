// Package httpjson writes the Sellora JSON envelope.
package httpjson

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/sellora/api/internal/platform/apperror"
)

type envelope struct {
	Error body `json:"error"`
}

type body struct {
	Code    string `json:"code"`
	Message string `json:"message"`
}

// WriteJSON sets the JSON content type and encodes body.
func WriteJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}

// WriteError writes the stable error envelope.
func WriteError(w http.ResponseWriter, status int, code, message string) {
	WriteJSON(w, status, envelope{
		Error: body{Code: code, Message: message},
	})
}

// WriteServiceError maps a domain error onto the envelope.
// A nil error is not treated as success. Phase 00 handlers must not
// respond 200 when an unimplemented service returns nothing.
func WriteServiceError(w http.ResponseWriter, err error) {
	var apiErr *apperror.Error
	if errors.As(err, &apiErr) && apiErr != nil {
		status := apiErr.Status
		if status == 0 {
			status = http.StatusInternalServerError
		}
		WriteError(w, status, apiErr.Code, apiErr.Message)
		return
	}
	WriteError(w, http.StatusInternalServerError, "internal_error", "internal error")
}
