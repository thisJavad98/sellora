package knowledge

import (
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/sellora/api/internal/platform/httpjson"
)

// RegisterRoutes mounts the knowledge-base contract. No URL is fetched.
func RegisterRoutes(r chi.Router) {
	svc := UnimplementedService{}
	r.Post("/knowledge-bases", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Create(r.Context(), "", "")
		httpjson.WriteServiceError(w, err)
	})
	r.Get("/knowledge-bases", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.List(r.Context(), "")
		httpjson.WriteServiceError(w, err)
	})
	r.Post("/knowledge-bases/{id}/documents", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.AddDocument(r.Context(), chi.URLParam(r, "id"), ""))
	})
	r.Post("/knowledge-bases/{id}/websites", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.AddWebsite(r.Context(), chi.URLParam(r, "id"), ""))
	})
	r.Get("/knowledge-bases/{id}/documents", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.ListDocuments(r.Context(), chi.URLParam(r, "id")))
	})
}
