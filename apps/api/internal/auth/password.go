package auth

import (
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/hex"
	"strings"
	"unicode/utf8"

	"golang.org/x/crypto/argon2"
	"golang.org/x/crypto/bcrypt"
)

const (
	minPasswordLength = 15
	maxPasswordLength = 128
	passwordMemory    = 19 * 1024
	passwordRounds    = 2
	passwordThreads   = 1
	passwordSaltSize  = 16
	passwordKeySize   = 32
	passwordPrefix    = "$argon2id$v=19$m=19456,t=2,p=1$"
)

func hashPassword(password string) (string, error) {
	salt := make([]byte, passwordSaltSize)
	if _, err := rand.Read(salt); err != nil {
		return "", err
	}
	key := derivePasswordKey(password, salt)
	return passwordPrefix + base64.RawStdEncoding.EncodeToString(salt) + "$" + base64.RawStdEncoding.EncodeToString(key), nil
}

func checkPassword(hash, password string) bool {
	encoded, ok := strings.CutPrefix(hash, passwordPrefix)
	if !ok {
		// Existing accounts still use bcrypt.
		return len(password) <= 72 && bcrypt.CompareHashAndPassword([]byte(hash), []byte(password)) == nil
	}
	saltText, keyText, ok := strings.Cut(encoded, "$")
	if !ok || utf8.RuneCountInString(password) > maxPasswordLength {
		return false
	}
	salt, saltErr := base64.RawStdEncoding.DecodeString(saltText)
	key, keyErr := base64.RawStdEncoding.DecodeString(keyText)
	if saltErr != nil || keyErr != nil || len(salt) != passwordSaltSize || len(key) != passwordKeySize {
		return false
	}
	return subtle.ConstantTimeCompare(key, derivePasswordKey(password, salt)) == 1
}

func derivePasswordKey(password string, salt []byte) []byte {
	return argon2.IDKey([]byte(password), salt, passwordRounds, passwordMemory, passwordThreads, passwordKeySize)
}

func isPredictablePassword(password string) bool {
	value := strings.ToLower(strings.TrimSpace(password))
	// Reject obvious repeats and common full passwords while allowing passphrases.
	runes := []rune(value)
	for period := 1; period <= 4 && period < len(runes); period++ {
		repeated := true
		for i := period; i < len(runes); i++ {
			if runes[i] != runes[i%period] {
				repeated = false
				break
			}
		}
		if repeated {
			return true
		}
	}
	switch value {
	case "", "123456789012345", "1234567890123456", "0123456789012345", "qwertyuiopasdfgh", "qwertyuiopasdfghjkl", "abcdefghijklmnopqrstuvwxyz", "password12345678", "password123456789", "passwordpassword", "correct horse battery staple":
		return true
	default:
		return false
	}
}

func newToken() (string, error) {
	buf := make([]byte, 32)
	if _, err := rand.Read(buf); err != nil {
		return "", err
	}
	return base64.RawURLEncoding.EncodeToString(buf), nil
}

func hashToken(token string) string {
	sum := sha256.Sum256([]byte(token))
	return hex.EncodeToString(sum[:])
}
