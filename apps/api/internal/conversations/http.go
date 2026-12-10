package conversations

import (
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/sellora/api/internal/platform/httpjson"
)

// RegisterRoutes mounts the conversation contract. No model is called.
func RegisterRoutes(r chi.Router) {
	svc := UnimplementedService{}
	r.Post("/conversations", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Create(r.Context(), "", "", "")
		httpjson.WriteServiceError(w, err)
	})
	r.Get("/conversations", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.List(r.Context(), "", "")
		httpjson.WriteServiceError(w, err)
	})
	r.Get("/conversations/{id}", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Get(r.Context(), chi.URLParam(r, "id"))
		httpjson.WriteServiceError(w, err)
	})
	r.Delete("/conversations/{id}", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Delete(r.Context(), chi.URLParam(r, "id")))
	})
	r.Get("/conversations/{id}/messages", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.ListMessages(r.Context(), chi.URLParam(r, "id")))
	})
	r.Post("/conversations/{id}/messages", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.CreateMessage(r.Context(), chi.URLParam(r, "id"), ""))
	})
	r.Post("/conversations/{id}/runs", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.StartRun(r.Context(), chi.URLParam(r, "id")))
	})
	r.Get("/conversations/{id}/runs/{runId}/events", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Events(r.Context(), chi.URLParam(r, "id"), chi.URLParam(r, "runId")))
	})
	r.Post("/conversations/{id}/runs/{runId}/cancel", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.CancelRun(r.Context(), chi.URLParam(r, "id"), chi.URLParam(r, "runId")))
	})
}
