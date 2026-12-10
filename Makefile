.PHONY: api worker migrate test fmt lint tidy compose-up compose-down compose-config

api:
	cd apps/api && go run ./cmd/api

worker:
	cd apps/api && go run ./cmd/worker

migrate:
	cd apps/api && go run ./cmd/migrate up

test:
	cd apps/api && go test ./...

fmt:
	cd apps/api && gofmt -w .

lint:
	cd apps/api && files="$$(gofmt -l .)"; if [ -n "$$files" ]; then printf '%s\n' "$$files"; exit 1; fi

tidy:
	cd apps/api && go mod tidy

compose-up:
	docker compose up --build

compose-down:
	docker compose down

compose-config:
	docker compose config
