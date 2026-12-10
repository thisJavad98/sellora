# ADR 0003: Tenant isolation

- Status: accepted
- Date: 2026-12-10

## Context

B2B data belongs to an `organization_id`. A personal B2C conversation has an empty `organization_id` and a required `user_id`. Leaking one organization into another, or leaking organization data to a personal buyer, is a product security failure.

Row Level Security in PostgreSQL enforces that boundary close to the data, but only when the policy is correct and tested. A wrong or inactive policy feels safe without stopping a read.

## Decision

Phase 00 defers isolation to application authorization and does not turn RLS on.

- Migrations do not `ENABLE ROW LEVEL SECURITY` and do not create policies.
- A SQL comment says explicitly that RLS is the next step and is not enabled.
- The roles `owner`, `admin`, `member`, and `viewer` are seeded with stable UUIDs so the authorization contract is fixed from now. The API does not enforce them.
- Every later query that reads tenant data must include `organization_id`, or the owning `user_id`, in its own predicate. "The database connection only comes from the application" is not enough, because a forgotten query uses that same connection.
- RLS is added when the policy for every tenant table, the application role, and positive and negative tests have been reviewed together. Until that day, the docs and the schema must not say RLS is active.

## Why application authorization comes first

The phase 00 schema does not yet have tables for agents, knowledge, search, Instagram, leads, or billing. Writing policies before those tables have their final shape produces dead policy. Product routes do not return data yet, so the current attack surface is not query writing. The cost of a wrong policy is higher than the cost of postponing it, as long as the fact that it is off stays visible.

## Consequences

- Until authorization is implemented, no product route may return a tenant row. That is the current state: those routes are `501`.
- The local Compose connection uses `sslmode=disable` only for the Docker network. A real environment needs TLS, and that connection is not itself a tenant boundary.
- Turning RLS on without tests violates this ADR.
