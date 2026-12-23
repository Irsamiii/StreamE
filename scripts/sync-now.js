import { JsonRepository } from '../server/storage/json-repository.js';
import { TmdbClient } from '../server/clients/tmdb-client.js';
import { EnrichmentService } from '../server/services/enrichment-service.js';
import { SyncWorker } from '../server/workers/sync-worker.js';
const repository = await new JsonRepository(process.env.DATA_FILE || './data/catalog-store.json').init();
const tmdb = new TmdbClient(process.env.TMDB_API_KEY || '');
const worker = new SyncWorker({ tmdb, repository, enrichment:new EnrichmentService(tmdb), pagesPerFeed:Number(process.env.SYNC_PAGES_PER_FEED || 5) });
console.log(JSON.stringify(await worker.sync(), null, 2));
