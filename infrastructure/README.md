# Local infrastructure

Phase 00 comes up with Docker Compose at the repository root. There is no separate service outside this composition.

| Service | Image | Role |
| --- | --- | --- |
| `postgres` | `pgvector/pgvector:pg16` | Database `sellora`, user `sellora`, port `5432` |
| `redis` | `redis:7-alpine` | Asynq queue, port `6379` |
| `migrate` | image built from `apps/api/Dockerfile` | `migrate up`, then exit |
| `api` | the same image | HTTP process on port `8080` |
| `worker` | the same image with a separate entrypoint | Connects to Redis and waits, with no handlers |

The PostgreSQL password comes from `POSTGRES_PASSWORD`. The local default is `sellora`. That default is not a production secret. `DATABASE_URL` inside Compose uses `sslmode=disable` because the connection stays on the Compose network.

The Dockerfile is multi-stage. The final binary runs as the `nonroot` user in a distroless image. Migrations are embedded in the `migrate` binary.

Row Level Security is not enabled on this database. Details are in `docs/adr/0003-tenant-isolation.md`.

If Docker is not installed on the machine, `docker compose config` and a migration run cannot be claimed. The API can still be built and tested with Go on the host, and without `DATABASE_URL` it does not report `/readyz` as ready.
