package conversations

import (
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/sellora/api/internal/platform/apperror"
	"github.com/sellora/api/internal/platform/httpjson"
)

// Identify reads the signed-in user from the request.
type Identify func(r *http.Request) (string, error)

type messageBody struct {
	Body string `json:"body"`
}

type titleBody struct {
	Title string `json:"title"`
}

// Handler is the HTTP adapter for a live conversation service.
type Handler struct {
	live     *Live
	identify Identify
}

// NewHandler wires the service to the current-user lookup.
func NewHandler(live *Live, identify Identify) *Handler {
	return &Handler{live: live, identify: identify}
}

// RegisterRoutes mounts conversation routes. A nil handler keeps the 501 contract.
func RegisterRoutes(r chi.Router, h *Handler) {
	if h == nil || h.live == nil {
		mountUnimplemented(r)
		return
	}
	r.Post("/conversations", h.create)
	r.Get("/conversations", h.list)
	r.Get("/conversations/{id}", h.get)
	r.Delete("/conversations/{id}", h.delete)
	r.Get("/conversations/{id}/messages", h.messages)
	r.Post("/conversations/{id}/messages", h.createMessage)
	r.Post("/conversations/{id}/runs", h.run)
	r.Get("/conversations/{id}/runs/{runId}/events", h.events)
	r.Post("/conversations/{id}/runs/{runId}/cancel", h.cancel)
}

func mountUnimplemented(r chi.Router) {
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

func (h *Handler) user(w http.ResponseWriter, r *http.Request) (string, bool) {
	userID, err := h.identify(r)
	if err != nil {
		httpjson.WriteServiceError(w, err)
		return "", false
	}
	return userID, true
}

func (h *Handler) create(w http.ResponseWriter, r *http.Request) {
	userID, ok := h.user(w, r)
	if !ok {
		return
	}
	var body titleBody
	if r.ContentLength != 0 {
		if err := decode(w, r, &body); err != nil {
			httpjson.WriteServiceError(w, err)
			return
		}
	}
	record, err := h.live.Create(r.Context(), userID, body.Title)
	if err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	httpjson.WriteJSON(w, http.StatusCreated, recordJSON(record))
}

func (h *Handler) list(w http.ResponseWriter, r *http.Request) {
	userID, ok := h.user(w, r)
	if !ok {
		return
	}
	records, err := h.live.List(r.Context(), userID)
	if err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	out := make([]map[string]string, 0, len(records))
	for _, record := range records {
		out = append(out, recordJSON(record))
	}
	httpjson.WriteJSON(w, http.StatusOK, map[string]any{"conversations": out})
}

func (h *Handler) get(w http.ResponseWriter, r *http.Request) {
	userID, ok := h.user(w, r)
	if !ok {
		return
	}
	record, err := h.live.Get(r.Context(), userID, chi.URLParam(r, "id"))
	if err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	httpjson.WriteJSON(w, http.StatusOK, recordJSON(record))
}

func (h *Handler) delete(w http.ResponseWriter, r *http.Request) {
	userID, ok := h.user(w, r)
	if !ok {
		return
	}
	if err := h.live.Delete(r.Context(), userID, chi.URLParam(r, "id")); err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) messages(w http.ResponseWriter, r *http.Request) {
	userID, ok := h.user(w, r)
	if !ok {
		return
	}
	messages, err := h.live.Messages(r.Context(), userID, chi.URLParam(r, "id"))
	if err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	httpjson.WriteJSON(w, http.StatusOK, map[string]any{"messages": messageList(messages)})
}

func (h *Handler) createMessage(w http.ResponseWriter, r *http.Request) {
	userID, ok := h.user(w, r)
	if !ok {
		return
	}
	var body messageBody
	if err := decode(w, r, &body); err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	message, err := h.live.AddUserMessage(r.Context(), userID, chi.URLParam(r, "id"), body.Body)
	if err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	httpjson.WriteJSON(w, http.StatusCreated, messageJSON(message))
}

func (h *Handler) run(w http.ResponseWriter, r *http.Request) {
	userID, ok := h.user(w, r)
	if !ok {
		return
	}
	run, err := h.live.Reply(r.Context(), userID, chi.URLParam(r, "id"))
	if err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	httpjson.WriteJSON(w, http.StatusOK, map[string]any{
		"id":      run.ID,
		"status":  run.Status,
		"message": messageJSON(run.Message),
	})
}

func (h *Handler) events(w http.ResponseWriter, r *http.Request) {
	userID, ok := h.user(w, r)
	if !ok {
		return
	}
	message, err := h.live.RunMessage(r.Context(), userID, chi.URLParam(r, "id"), chi.URLParam(r, "runId"))
	if err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	payload, _ := json.Marshal(messageJSON(message))
	_, _ = w.Write([]byte("event: message\ndata: " + string(payload) + "\n\n"))
	_, _ = w.Write([]byte("event: done\ndata: {\"status\":\"completed\"}\n\n"))
	if f, ok := w.(http.Flusher); ok {
		f.Flush()
	}
}

func (h *Handler) cancel(w http.ResponseWriter, r *http.Request) {
	userID, ok := h.user(w, r)
	if !ok {
		return
	}
	_, err := h.live.RunMessage(r.Context(), userID, chi.URLParam(r, "id"), chi.URLParam(r, "runId"))
	if err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	httpjson.WriteError(w, http.StatusConflict, "already_finished", "that reply is already finished")
}

func recordJSON(record Record) map[string]string {
	return map[string]string{"id": record.ID, "title": record.Title, "status": record.Status}
}

func messageJSON(message Message) map[string]string {
	return map[string]string{"id": message.ID, "role": message.Role, "body": message.Body}
}

func messageList(messages []Message) []map[string]string {
	out := make([]map[string]string, 0, len(messages))
	for _, message := range messages {
		out = append(out, messageJSON(message))
	}
	return out
}

func decode(w http.ResponseWriter, r *http.Request, dst any) error {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<16)
	if err := json.NewDecoder(r.Body).Decode(dst); err != nil {
		return apperror.New(http.StatusBadRequest, "invalid_body", "the request body is not valid JSON")
	}
	return nil
}
