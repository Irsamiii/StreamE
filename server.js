import { resolve } from 'node:path';
import { JsonRepository } from './server/storage/json-repository.js';
import { TmdbClient } from './server/clients/tmdb-client.js';
import { EnrichmentService } from './server/services/enrichment-service.js';
import { SyncWorker } from './server/workers/sync-worker.js';
import { createApp } from './server/app.js';

const repository = await new JsonRepository(process.env.DATA_FILE || './data/catalog-store.json').init();
const tmdb = new TmdbClient(process.env.TMDB_API_KEY || '');
const enrichment = new EnrichmentService(tmdb);
const worker = new SyncWorker({ tmdb, repository, enrichment, pagesPerFeed:Number(process.env.SYNC_PAGES_PER_FEED || 5) });
const app = createApp({ repository, worker });
const port = Number(process.env.PORT || 3000), host = process.env.HOST || '127.0.0.1';
app.listen(port, host, () => console.log(`VF Cinéma listening at http://${host}:${port}`));
const interval = Number(process.env.SYNC_INTERVAL_MINUTES || 360) * 60_000;
if (process.env.TMDB_API_KEY && interval > 0) {
  setTimeout(() => worker.sync().catch(error => console.error('Initial sync failed:', error.message)), 2000);
  setInterval(() => worker.sync().catch(error => console.error('Scheduled sync failed:', error.message)), interval);
}
