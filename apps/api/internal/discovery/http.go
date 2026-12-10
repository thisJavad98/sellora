package discovery

import (
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/sellora/api/internal/platform/httpjson"
)

// RegisterRoutes mounts the search contract. No search is executed.
func RegisterRoutes(r chi.Router) {
	svc := UnimplementedService{}
	r.Post("/search", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Create(r.Context(), "", "")
		httpjson.WriteServiceError(w, err)
	})
	r.Get("/search/{id}", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Get(r.Context(), chi.URLParam(r, "id"))
		httpjson.WriteServiceError(w, err)
	})
	r.Get("/search/{id}/results", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Results(r.Context(), chi.URLParam(r, "id")))
	})
	r.Post("/search/{id}/feedback", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Feedback(r.Context(), chi.URLParam(r, "id"), 0))
	})
}
