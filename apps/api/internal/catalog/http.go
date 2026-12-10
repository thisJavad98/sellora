package catalog

import (
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/sellora/api/internal/platform/httpjson"
)

// RegisterRoutes mounts the product contract. Static paths are registered
// before /products/{id} so import and compare are not captured as ids.
func RegisterRoutes(r chi.Router) {
	svc := UnimplementedService{}
	r.Get("/products", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.List(r.Context(), "")
		httpjson.WriteServiceError(w, err)
	})
	r.Post("/products", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Create(r.Context(), Product{})
		httpjson.WriteServiceError(w, err)
	})
	r.Post("/products/import", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Import(r.Context(), ""))
	})
	r.Post("/products/compare", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Compare(r.Context(), nil))
	})
	r.Get("/products/{id}", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Get(r.Context(), chi.URLParam(r, "id"))
		httpjson.WriteServiceError(w, err)
	})
	r.Patch("/products/{id}", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Update(r.Context(), Product{ID: chi.URLParam(r, "id")})
		httpjson.WriteServiceError(w, err)
	})
	r.Post("/products/{id}/save", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Save(r.Context(), "", chi.URLParam(r, "id")))
	})
	r.Delete("/products/{id}/save", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Unsave(r.Context(), "", chi.URLParam(r, "id")))
	})
}
