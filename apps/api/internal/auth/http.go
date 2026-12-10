package auth

import (
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/sellora/api/internal/platform/httpjson"
)

// RegisterRoutes mounts the auth contract. Every handler returns the typed
// not-implemented error. Request bodies are not parsed.
func RegisterRoutes(r chi.Router) {
	svc := UnimplementedService{}
	r.Post("/auth/register", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Register(r.Context(), RegisterInput{}))
	})
	r.Post("/auth/login", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Login(r.Context(), LoginInput{}))
	})
	r.Post("/auth/logout", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Logout(r.Context(), ""))
	})
	r.Post("/auth/refresh", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Refresh(r.Context(), ""))
	})
	r.Get("/auth/me", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Me(r.Context(), "")
		httpjson.WriteServiceError(w, err)
	})
}
