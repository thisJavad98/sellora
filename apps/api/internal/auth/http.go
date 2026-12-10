package auth

import (
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/sellora/api/internal/platform/apperror"
	"github.com/sellora/api/internal/platform/httpjson"
)

type credentials struct {
	Email    string `json:"email"`
	Password string `json:"password"`
	Name     string `json:"name"`
	Locale   string `json:"locale"`
}

type accountBody struct {
	ID     string `json:"id"`
	Email  string `json:"email"`
	Name   string `json:"name"`
	Locale string `json:"locale"`
}

func writeAccount(w http.ResponseWriter, status int, account Account) {
	httpjson.WriteJSON(w, status, accountBody{
		ID: account.ID, Email: account.Email, Name: account.Name, Locale: account.Locale,
	})
}

// RegisterRoutes mounts auth routes. A nil live service keeps the 501 contract.
func RegisterRoutes(r chi.Router, live *Live) {
	if live == nil {
		mountUnimplemented(r)
		return
	}
	r.Post("/auth/register", live.register)
	r.Post("/auth/login", live.login)
	r.Post("/auth/logout", live.logout)
	r.Post("/auth/refresh", live.refresh)
	r.Get("/auth/me", live.me)
	r.Patch("/auth/me", live.updateMe)
}

func mountUnimplemented(r chi.Router) {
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

func (l *Live) register(w http.ResponseWriter, r *http.Request) {
	var body credentials
	if err := decode(w, r, &body); err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	issued, err := l.Register(r.Context(), body.Email, body.Password, body.Name, body.Locale, r.UserAgent(), ClientIP(r))
	if err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	SetCookie(w, issued.Token, issued.Expires, l.secure)
	writeAccount(w, http.StatusCreated, issued.Account)
}

func (l *Live) login(w http.ResponseWriter, r *http.Request) {
	var body credentials
	if err := decode(w, r, &body); err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	issued, err := l.Login(r.Context(), body.Email, body.Password, r.UserAgent(), ClientIP(r))
	if err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	SetCookie(w, issued.Token, issued.Expires, l.secure)
	writeAccount(w, http.StatusOK, issued.Account)
}

func (l *Live) logout(w http.ResponseWriter, r *http.Request) {
	if err := l.Logout(r.Context(), ReadCookie(r)); err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	ClearCookie(w, l.secure)
	w.WriteHeader(http.StatusNoContent)
}

func (l *Live) refresh(w http.ResponseWriter, r *http.Request) {
	issued, err := l.Refresh(r.Context(), ReadCookie(r))
	if err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	SetCookie(w, issued.Token, issued.Expires, l.secure)
	writeAccount(w, http.StatusOK, issued.Account)
}

func (l *Live) me(w http.ResponseWriter, r *http.Request) {
	account, err := l.Me(r.Context(), ReadCookie(r))
	if err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	writeAccount(w, http.StatusOK, account)
}

func (l *Live) updateMe(w http.ResponseWriter, r *http.Request) {
	var body credentials
	if err := decode(w, r, &body); err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	account, err := l.UpdateMe(r.Context(), ReadCookie(r), body.Name, body.Locale)
	if err != nil {
		httpjson.WriteServiceError(w, err)
		return
	}
	writeAccount(w, http.StatusOK, account)
}

func decode(w http.ResponseWriter, r *http.Request, dst any) error {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<16)
	dec := json.NewDecoder(r.Body)
	if err := dec.Decode(dst); err != nil {
		return apperror.New(http.StatusBadRequest, "invalid_body", "the request body is not valid JSON")
	}
	return nil
}
