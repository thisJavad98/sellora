package billing

import (
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/sellora/api/internal/platform/httpjson"
)

// RegisterRoutes mounts the billing contract. No payment is created.
func RegisterRoutes(r chi.Router) {
	svc := UnimplementedService{}
	r.Get("/plans", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.ListPlans(r.Context()))
	})
	r.Get("/subscriptions/current", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Current(r.Context(), "")
		httpjson.WriteServiceError(w, err)
	})
	r.Post("/subscriptions", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Subscribe(r.Context(), "", "")
		httpjson.WriteServiceError(w, err)
	})
	r.Get("/usage", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Usage(r.Context(), ""))
	})
	r.Get("/invoices", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Invoices(r.Context(), ""))
	})
}
