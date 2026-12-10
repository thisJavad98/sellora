package recommendations

import "context"

// Recommendation is the MVP entity. Score is meaningful only after a real
// ranker exists. This package does not invent scores.
type Recommendation struct {
	ID        string
	UserID    string
	ProductID string
	Score     float64
	Reason    string
}

// Repository loads stored recommendations.
type Repository interface {
	ListByUser(ctx context.Context, userID string) ([]Recommendation, error)
}

// Service is the recommendation use-case boundary.
type Service interface {
	ListForUser(ctx context.Context, userID string) ([]Recommendation, error)
}
