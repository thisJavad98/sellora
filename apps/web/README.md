# Sellora web

Marketing pages and application shells. This is a Next.js server. It does not use a static export (`output: 'export'`), because sessions and response streaming will need the server later.

## Run

Node must be 22 or newer. The default shell on this machine is 20.

```bash
source ~/.nvm/nvm.sh
nvm use 22
npm install
npm run dev
```

English home: [http://localhost:3000/en](http://localhost:3000/en)

Persian home: [http://localhost:3000/fa](http://localhost:3000/fa)

`npm run build`, `npm run typecheck`, and `npm run lint` are available. The Docker image builds and runs this directory on port 3000 as a non-root user. This directory does not change `docker-compose.yml`.

## Gate

The address the skill checked: `http://localhost:3000/en`.

```
GATE: ERROR (consistency.mjs could not walk 1440, 390)
```

The Chrome renderer died during the check. The skill said not to run that same check again.

## Color and type

The primary color is orange (`#e4570c` accent, `#c43b09` on buttons). Persian pages use Vazirmatn. English pages use Geist. Details are in `docs/product/design-direction.md`.

The browser calls the API through `/backend`, which this server proxies to `API_URL` (default `http://localhost:8080`). Sign-in and the conversation need that API, with `XAI_API_KEY` set for a model reply.
