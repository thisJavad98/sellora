package agents

import (
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/sellora/api/internal/platform/httpjson"
)

// RegisterRoutes mounts the agent contract. Test and publish do not call a model.
func RegisterRoutes(r chi.Router) {
	svc := UnimplementedService{}
	r.Post("/agents", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Create(r.Context(), "", "")
		httpjson.WriteServiceError(w, err)
	})
	r.Get("/agents", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.List(r.Context(), "")
		httpjson.WriteServiceError(w, err)
	})
	r.Get("/agents/{id}", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Get(r.Context(), chi.URLParam(r, "id"))
		httpjson.WriteServiceError(w, err)
	})
	r.Patch("/agents/{id}", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Update(r.Context(), chi.URLParam(r, "id"), "")
		httpjson.WriteServiceError(w, err)
	})
	r.Post("/agents/{id}/test", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Test(r.Context(), chi.URLParam(r, "id"), ""))
	})
	r.Post("/agents/{id}/publish", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Publish(r.Context(), chi.URLParam(r, "id")))
	})
}
