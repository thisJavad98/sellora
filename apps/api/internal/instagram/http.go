package instagram

import (
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/sellora/api/internal/platform/httpjson"
)

// RegisterRoutes mounts the Instagram contract. The callback does not exchange
// an OAuth code or redirect to a success page.
func RegisterRoutes(r chi.Router) {
	svc := UnimplementedService{}
	r.Get("/integrations/instagram/status", func(w http.ResponseWriter, r *http.Request) {
		_, err := svc.Status(r.Context(), "")
		httpjson.WriteServiceError(w, err)
	})
	r.Post("/integrations/instagram/connect", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Connect(r.Context(), ""))
	})
	r.Get("/integrations/instagram/callback", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Callback(r.Context(), r.URL.RawQuery))
	})
	r.Delete("/integrations/instagram", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Disconnect(r.Context(), ""))
	})
	r.Post("/instagram/reels/import", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.ImportReel(r.Context(), "", ""))
	})
	r.Get("/instagram/reels/{id}", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.GetReel(r.Context(), chi.URLParam(r, "id")))
	})
	r.Post("/instagram/search", func(w http.ResponseWriter, r *http.Request) {
		httpjson.WriteServiceError(w, svc.Search(r.Context(), "", ""))
	})
}
