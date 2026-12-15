package auth

import (
	"context"
	"errors"
	"net"
	"net/http"
	"net/mail"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/sellora/api/internal/platform/apperror"
)

const sessionTTL = 14 * 24 * time.Hour

var errEmailTaken = errors.New("email taken")

// Issued is a new session. Token is the raw cookie value.
type Issued struct {
	Account Account
	Token   string
	Expires time.Time
}

// Live is the working authentication service.
type Live struct {
	store  Store
	secure bool
	now    func() time.Time
}

// NewLive returns a service. secure sets the cookie Secure flag.
func NewLive(store Store, secure bool) *Live {
	return &Live{store: store, secure: secure, now: time.Now}
}

// Public strips the password hash before a response.
func Public(account Account) Account {
	account.PasswordHash = ""
	if account.Locale != "fa" {
		account.Locale = "fa"
	}
	return account
}

func (l *Live) Register(ctx context.Context, email, password, name, locale, userAgent, ip string) (Issued, error) {
	email = strings.ToLower(strings.TrimSpace(email))
	address, err := mail.ParseAddress(email)
	if err != nil || address.Address != email || len(email) > 254 {
		return Issued{}, apperror.New(http.StatusBadRequest, "invalid_email", "enter an email address")
	}
	length := utf8.RuneCountInString(password)
	if length < minPasswordLength || length > maxPasswordLength {
		return Issued{}, apperror.New(http.StatusBadRequest, "invalid_password", "use a password of 8 to 128 characters")
	}
	if isPredictablePassword(password) {
		return Issued{}, apperror.New(http.StatusBadRequest, "weak_password", "choose a less predictable password")
	}
	name, locale, err = cleanProfile(name, locale)
	if err != nil {
		return Issued{}, err
	}
	hash, err := hashPassword(password)
	if err != nil {
		return Issued{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	account, err := l.store.CreateAccount(ctx, email, hash, name, locale)
	if errors.Is(err, errEmailTaken) {
		return Issued{}, apperror.New(http.StatusConflict, "email_taken", "an account with that email already exists")
	}
	if err != nil {
		return Issued{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	return l.issue(ctx, account, userAgent, ip)
}

func (l *Live) Login(ctx context.Context, email, password, userAgent, ip string) (Issued, error) {
	email = strings.ToLower(strings.TrimSpace(email))
	account, err := l.store.FindByEmail(ctx, email)
	if errors.Is(err, ErrNotFound) || (err == nil && (account.Status != "active" || !checkPassword(account.PasswordHash, password))) {
		return Issued{}, apperror.New(http.StatusUnauthorized, "invalid_credentials", "the email or password is wrong")
	}
	if err != nil {
		return Issued{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	return l.issue(ctx, account, userAgent, ip)
}

func (l *Live) Logout(ctx context.Context, rawToken string) error {
	if strings.TrimSpace(rawToken) == "" {
		return nil
	}
	sessionID, _, _, err := l.store.FindSession(ctx, hashToken(rawToken))
	if errors.Is(err, ErrNotFound) {
		return nil
	}
	if err != nil {
		return apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	if err := l.store.Revoke(ctx, sessionID); err != nil {
		return apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	return nil
}

func (l *Live) Refresh(ctx context.Context, rawToken string) (Issued, error) {
	sessionID, account, _, err := l.lookup(ctx, rawToken)
	if err != nil {
		return Issued{}, err
	}
	expires := l.now().Add(sessionTTL)
	if err := l.store.Extend(ctx, sessionID, expires); err != nil {
		return Issued{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	return Issued{Account: Public(account), Token: rawToken, Expires: expires}, nil
}

func (l *Live) Me(ctx context.Context, rawToken string) (Account, error) {
	_, account, _, err := l.lookup(ctx, rawToken)
	if err != nil {
		return Account{}, err
	}
	return Public(account), nil
}

func (l *Live) UpdateMe(ctx context.Context, rawToken, name, locale string) (Account, error) {
	_, account, _, err := l.lookup(ctx, rawToken)
	if err != nil {
		return Account{}, err
	}
	name, locale, err = cleanProfile(name, locale)
	if err != nil {
		return Account{}, err
	}
	updated, err := l.store.UpdateProfile(ctx, account.ID, name, locale)
	if err != nil {
		return Account{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	return Public(updated), nil
}

// UserID resolves the session cookie to an account id.
func (l *Live) UserID(r *http.Request) (string, error) {
	account, err := l.Me(r.Context(), ReadCookie(r))
	if err != nil {
		return "", err
	}
	return account.ID, nil
}

func (l *Live) issue(ctx context.Context, account Account, userAgent, ip string) (Issued, error) {
	token, err := newToken()
	if err != nil {
		return Issued{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	expires := l.now().Add(sessionTTL)
	if _, err := l.store.InsertSession(ctx, account.ID, hashToken(token), trimUA(userAgent), ip, expires); err != nil {
		return Issued{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	return Issued{Account: Public(account), Token: token, Expires: expires}, nil
}

func (l *Live) lookup(ctx context.Context, rawToken string) (string, Account, time.Time, error) {
	if strings.TrimSpace(rawToken) == "" {
		return "", Account{}, time.Time{}, apperror.New(http.StatusUnauthorized, "unauthenticated", "sign in to continue")
	}
	sessionID, account, expires, err := l.store.FindSession(ctx, hashToken(rawToken))
	if errors.Is(err, ErrNotFound) {
		return "", Account{}, time.Time{}, apperror.New(http.StatusUnauthorized, "unauthenticated", "sign in to continue")
	}
	if err != nil {
		return "", Account{}, time.Time{}, apperror.New(http.StatusInternalServerError, "internal_error", "internal error")
	}
	return sessionID, account, expires, nil
}

func cleanProfile(name, locale string) (string, string, error) {
	name = strings.TrimSpace(name)
	locale = strings.TrimSpace(locale)
	if locale == "" || locale == "en" {
		locale = "fa"
	}
	if length := utf8.RuneCountInString(name); length < 2 || length > 80 {
		return "", "", apperror.New(http.StatusBadRequest, "invalid_name", "use a name of 2 to 80 characters")
	}
	if locale != "fa" {
		return "", "", apperror.New(http.StatusBadRequest, "invalid_locale", "use Persian")
	}
	return name, locale, nil
}

func trimUA(value string) string {
	value = strings.TrimSpace(value)
	if len(value) > 400 {
		return value[:400]
	}
	return value
}

// ClientIP returns a parseable IP, or an empty string.
func ClientIP(r *http.Request) string {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		host = r.RemoteAddr
	}
	if net.ParseIP(host) == nil {
		return ""
	}
	return host
}
