package jobs

import "context"

const (
	// QueueWebsiteIngestion fetches pages a tenant submitted to a knowledge base.
	QueueWebsiteIngestion = "website_ingestion"
	// QueueDocumentProcessing extracts text from an uploaded document.
	QueueDocumentProcessing = "document_processing"
	// QueueEmbeddingGeneration writes vectors after a model is chosen.
	QueueEmbeddingGeneration = "embedding_generation"
	// QueueProductImport loads a catalog file the tenant uploaded.
	QueueProductImport = "product_import"
	// QueueInstagramMediaSync syncs media for a connected professional account.
	QueueInstagramMediaSync = "instagram_media_sync"
	// QueueReelAnalysis analyzes a reel URL the user or business submitted.
	QueueReelAnalysis = "reel_analysis"
)

// QueueNames returns the queues the worker listens on.
func QueueNames() []string {
	return []string{
		QueueWebsiteIngestion,
		QueueDocumentProcessing,
		QueueEmbeddingGeneration,
		QueueProductImport,
		QueueInstagramMediaSync,
		QueueReelAnalysis,
	}
}

// Handler processes one task payload.
type Handler func(ctx context.Context, payload []byte) error

// Handlers maps a task type to a processor.
// The map is empty in phase 00. Do not register a handler that succeeds
// without doing the work.
var Handlers = map[string]Handler{}

// Record is the MVP durable job row, separate from the Redis queue.
type Record struct {
	ID             string
	OrganizationID string
	Queue          string
	TaskType       string
	Status         string
}

// Repository stores job records. The worker does not write them yet.
type Repository interface {
	Create(ctx context.Context, record Record) error
	FindByID(ctx context.Context, id string) (Record, error)
}

// Service is the enqueue boundary. No implementation publishes to Redis.
type Service interface {
	Enqueue(ctx context.Context, queue, taskType string, payload []byte) error
}
