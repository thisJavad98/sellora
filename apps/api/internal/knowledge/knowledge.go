package knowledge

import (
	"context"

	"github.com/sellora/api/internal/platform/apperror"
)

// KnowledgeBase is the MVP entity. Documents and websites belong to one base
// and one organization.
type KnowledgeBase struct {
	ID             string
	OrganizationID string
	Name           string
}

// Repository persists knowledge bases.
type Repository interface {
	Create(ctx context.Context, base KnowledgeBase) error
	FindByID(ctx context.Context, id string) (KnowledgeBase, error)
}

// Service is the knowledge use-case boundary.
type Service interface {
	Create(ctx context.Context, organizationID, name string) (KnowledgeBase, error)
	List(ctx context.Context, organizationID string) ([]KnowledgeBase, error)
	AddDocument(ctx context.Context, baseID, filename string) error
	AddWebsite(ctx context.Context, baseID, websiteURL string) error
	ListDocuments(ctx context.Context, baseID string) error
}

// UnimplementedService refuses every knowledge operation.
type UnimplementedService struct{}

var _ Service = UnimplementedService{}

func (UnimplementedService) Create(context.Context, string, string) (KnowledgeBase, error) {
	return KnowledgeBase{}, apperror.NotImplemented("creating a knowledge base is not implemented")
}

func (UnimplementedService) List(context.Context, string) ([]KnowledgeBase, error) {
	return nil, apperror.NotImplemented("listing knowledge bases is not implemented")
}

func (UnimplementedService) AddDocument(context.Context, string, string) error {
	return apperror.NotImplemented("adding a knowledge document is not implemented")
}

func (UnimplementedService) AddWebsite(context.Context, string, string) error {
	return apperror.NotImplemented("adding a knowledge website is not implemented")
}

func (UnimplementedService) ListDocuments(context.Context, string) error {
	return apperror.NotImplemented("listing knowledge documents is not implemented")
}
