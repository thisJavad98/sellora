package agents

import (
	"context"

	"github.com/sellora/api/internal/platform/apperror"
)

// Agent is the MVP entity for one tenant sales agent.
type Agent struct {
	ID             string
	OrganizationID string
	Name           string
	Status         string
}

// Repository persists agent definitions. Versions are a later table.
type Repository interface {
	Create(ctx context.Context, agent Agent) error
	FindByID(ctx context.Context, id string) (Agent, error)
	Update(ctx context.Context, agent Agent) error
}

// Service is the sales-agent use-case boundary.
type Service interface {
	Create(ctx context.Context, organizationID, name string) (Agent, error)
	List(ctx context.Context, organizationID string) ([]Agent, error)
	Get(ctx context.Context, id string) (Agent, error)
	Update(ctx context.Context, id, name string) (Agent, error)
	Test(ctx context.Context, id, prompt string) error
	Publish(ctx context.Context, id string) error
}

// UnimplementedService refuses every agent operation.
type UnimplementedService struct{}

var _ Service = UnimplementedService{}

func (UnimplementedService) Create(context.Context, string, string) (Agent, error) {
	return Agent{}, apperror.NotImplemented("creating an agent is not implemented")
}

func (UnimplementedService) List(context.Context, string) ([]Agent, error) {
	return nil, apperror.NotImplemented("listing agents is not implemented")
}

func (UnimplementedService) Get(context.Context, string) (Agent, error) {
	return Agent{}, apperror.NotImplemented("fetching an agent is not implemented")
}

func (UnimplementedService) Update(context.Context, string, string) (Agent, error) {
	return Agent{}, apperror.NotImplemented("updating an agent is not implemented")
}

func (UnimplementedService) Test(context.Context, string, string) error {
	return apperror.NotImplemented("agent test runs are not implemented")
}

func (UnimplementedService) Publish(context.Context, string) error {
	return apperror.NotImplemented("publishing an agent is not implemented")
}
