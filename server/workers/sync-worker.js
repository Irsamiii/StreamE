import { normalizeMovie } from '../models/movie.js';
const FEEDS = ['discover', 'now_playing', 'upcoming', 'popular'];

export class SyncWorker {
  constructor({ tmdb, repository, enrichment, pagesPerFeed = 5 }) { Object.assign(this, { tmdb, repository, enrichment, pagesPerFeed }); this.running = null; }
  sync() {
    if (this.running) return this.running;
    this.running = this.run().finally(() => { this.running = null; }); return this.running;
  }
  async run() {
    const found = new Map();
    for (const feed of FEEDS) {
      const previous = Number(this.repository.metadata().cursors[feed] || 0);
      const start = previous >= this.pagesPerFeed ? 1 : previous + 1;
      const end = Math.min(start + this.pagesPerFeed - 1, 500);
      const fetcher = this.tmdb[feed === 'now_playing' ? 'nowPlaying' : feed].bind(this.tmdb);
      for (let page = start; page <= end; page++) {
        const response = await fetcher(page);
        for (const item of response.results || []) found.set(String(item.id), normalizeMovie(item));
        await this.repository.setCursor(feed, page >= 500 ? 1 : page);
      }
    }
    const enriched = [];
    for (const movie of found.values()) enriched.push(await this.enrichment.enrich(movie));
    await this.repository.upsertMany(enriched);
    await this.repository.setLastSync();
    return { addedOrUpdated: enriched.length, total: this.repository.metadata().count, lastSyncAt: this.repository.metadata().lastSyncAt };
  }
}
