# VF Cinéma

VF Cinéma is a self-hostable movie catalog with a server-side TMDB integration. It stores movie metadata and legal user-provided trailer/embed links on the server. It does not host or distribute movie video files.

## Requirements and setup

- Node.js 18 or newer (uses the built-in `fetch` API).
- A TMDB API key for ingestion and enrichment: <https://www.themoviedb.org/settings/api>.

From the project directory:

```sh
npm install
```

Copy `.env.example` to `.env` and set `TMDB_API_KEY`. Environment variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `TMDB_API_KEY` | unset | Server-only TMDB credential; never sent to the browser. |
| `PORT` | `3000` | HTTP port. |
| `HOST` | `127.0.0.1` | Bind address; set to `0.0.0.0` behind a container/reverse proxy. |
| `SYNC_INTERVAL_MINUTES` | `360` | Scheduled sync cadence; set to `0` to disable the timer. |
| `SYNC_PAGES_PER_FEED` | `5` | Pages swept per catalog feed in each sync (maximum effective TMDB page is 500). |
| `DATA_FILE` | `./data/catalog-store.json` | Persistent JSON repository file. Keep it on durable storage and back it up. |

Start the server with `npm start`, then open `http://127.0.0.1:3000`. `npm run dev` starts Node watch mode. A configured server schedules an initial sync shortly after startup and repeats it at the configured interval. Trigger a sync on demand with the UI button or `npm run sync` (the CLI command reads the same environment variables). The API endpoint is `POST /api/sync`.

## API

- `GET /api/movies?page=1&limit=100&q=&genre=&status=` returns a paginated catalog.
- `GET /api/movies/:id` returns one stored movie.
- `POST /api/sync` runs a catalog sync.
- `GET /api/sync/status` reports saved cursor and sync metadata.
- `POST /api/movies/:id/sources` accepts `{ "sources": [{ "url": "https://…", "type": "Trailer", "verified": false }] }`.
- `PATCH /api/movies/:id/dub-status` accepts `{ "status": "VF Available", "verified": true }` for a manual confirmation, or any supported status with `verified: false` to remove the override.

## Sync and French dub status

The sync worker sweeps `discover`, `now_playing`, `upcoming`, and `popular` TMDB feeds. It persists per-feed pagination cursors and rotates back to the first pages after reaching the configured sweep depth, so each run can pick up current releases and older catalog pages. The JSON repository writes changes atomically and is isolated behind a repository interface for a future SQLite/Postgres adapter.

Enrichment checks French translations, French release date records, and French watch-provider availability. These fields indicate a French release or distribution, not a confirmed audio track. Accordingly, those partial signals receive **FR Release / Check**. A movie is automatically **VF Available** only when its original language is French and a French release record exists; manually verify a dub through the movie detail dialog to set **VF Available** with `dubVerified: true`. Other titles remain **Dub Pending**. Do not treat subtitles or provider presence as proof of French dubbing.

Sources are stored server-side and must be HTTP(S) URLs. The UI embeds YouTube/Vimeo previews and opens other URLs at their source. Add only links you are authorized to share. No video files are uploaded or served by this application.

## Deployment notes

Place a TLS-terminating reverse proxy in front of the Node server for public access, set `HOST=0.0.0.0` as needed, and protect the service with your chosen authentication/access controls before allowing public edits or sync requests. The starter API is intentionally small and does not include user accounts or edit authorization. Keep `.env` and the generated data file private and backed up.
