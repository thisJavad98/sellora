package deals

import (
	"context"
	"sync"
	"time"
)

// Source reads public listings. It does not decide which ones are worth buying.
type Source interface {
	Scan(ctx context.Context) ([]Listing, error)
}

// Result is one completed comparison.
type Result struct {
	CheckedAt time.Time
	Deals     []Deal
}

// Service caches a comparison so a page view does not rescan the web.
type Service struct {
	src   Source
	now   func() time.Time
	ttl   time.Duration
	mu    sync.Mutex
	at    time.Time
	have  bool
	deals []Deal
}

// NewService compares listings from src. A successful result is reused for ten minutes.
func NewService(src Source) *Service {
	return &Service{src: src, now: time.Now, ttl: 10 * time.Minute}
}

// List returns offers worth buying. A failed scan reuses a result from the last half hour.
func (s *Service) List(ctx context.Context) (Result, error) {
	s.mu.Lock()
	now := s.now()
	if s.have && now.Sub(s.at) < s.ttl {
		result := Result{CheckedAt: s.at, Deals: cloneDeals(s.deals)}
		s.mu.Unlock()
		return result, nil
	}
	staleOK := s.have && now.Sub(s.at) < 30*time.Minute
	stale := Result{CheckedAt: s.at, Deals: cloneDeals(s.deals)}
	s.mu.Unlock()

	// The catalog read stays off the lock so one slow source cannot stop
	// every other product request from getting a response.
	ctx, cancel := context.WithTimeout(ctx, 18*time.Second)
	defer cancel()
	listings, err := s.src.Scan(ctx)
	if err != nil {
		if staleOK {
			return stale, nil
		}
		return Result{}, err
	}
	found := make([]Deal, 0, len(listings))
	for _, listing := range listings {
		if deal, ok := Judge(listing); ok {
			found = append(found, deal)
		}
	}
	ranked := Rank(found)
	checked := s.now()
	s.mu.Lock()
	s.deals = ranked
	s.at = checked
	s.have = true
	result := Result{CheckedAt: checked, Deals: cloneDeals(ranked)}
	s.mu.Unlock()
	return result, nil
}

func cloneDeals(in []Deal) []Deal {
	if len(in) == 0 {
		return []Deal{}
	}
	out := make([]Deal, len(in))
	copy(out, in)
	return out
}
