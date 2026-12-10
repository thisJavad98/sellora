# ADR 0001: Modular monolith

- Status: accepted
- Date: 2026-12-10

## Context

Sellora is a B2C shopping assistant and a B2B sales agent at the same time. The domains depend on each other: a conversation connects to the catalog, knowledge, and billing. Splitting those boundaries into separate services in phase 00 would add network, deployment, and data-consistency cost before the product load requires it.

## Decision

The system is a modular monolith. One Go module in `apps/api` builds the `cmd/api`, `cmd/worker`, and `cmd/migrate` processes. Each domain has its own package under `internal` and talks to the others only through service and repository interfaces. PostgreSQL and Redis are shared infrastructure. The queue lives in the same program, using Asynq.

Separate network services, Kubernetes, and Kafka are out of scope for this phase.

## Consequences

- Local deployment is one image and two commands (`api` and `worker`).
- A database transaction stays inside one process.
- Domain boundaries have to be kept in code review, because the compiler alone does not stop a sloppy import.
- If a domain has to split out later, its package and tables are the starting point, not a rewrite into microservices.
