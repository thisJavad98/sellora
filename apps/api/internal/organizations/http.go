package organizations

import (
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/sellora/api/internal/platform/httpjson"
)

// RegisterRoutes mounts the organization contract. Handlers do not write rows.
func RegisterRoutes(r chi.Router) {
	svc := UnimplementedService{}
	r.Post("/organizations", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Create(r.Context(), "", "")
		httpjson.WriteServiceError(w, err)
	})
	r.Get("/organizations", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.List(r.Context())
		httpjson.WriteServiceError(w, err)
	})
	r.Get("/organizations/{id}", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Get(r.Context(), chi.URLParam(r, "id"))
		httpjson.WriteServiceError(w, err)
	})
	r.Patch("/organizations/{id}", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Update(r.Context(), chi.URLParam(r, "id"), "")
		httpjson.WriteServiceError(w, err)
	})
	r.Post("/organizations/{id}/invitations", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Invite(r.Context(), chi.URLParam(r, "id"), "", ""))
	})
}
