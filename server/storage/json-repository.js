import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { normalizeMovie } from '../models/movie.js';

export class JsonRepository {
  constructor(file) { this.file = resolve(file); this.state = { movies: {}, cursors: {}, lastSyncAt: null }; this.queue = Promise.resolve(); }
  async init() {
    await mkdir(dirname(this.file), { recursive: true });
    try { this.state = { ...this.state, ...JSON.parse(await readFile(this.file, 'utf8')) }; }
    catch (error) { if (error.code !== 'ENOENT') throw error; await this.persist(); }
    return this;
  }
  async persist() {
    const temporary = `${this.file}.tmp`;
    await writeFile(temporary, JSON.stringify(this.state, null, 2), 'utf8');
    await rename(temporary, this.file);
  }
  mutate(operation) {
    const result = this.queue.then(async () => { const value = await operation(); await this.persist(); return value; });
    this.queue = result.catch(() => {}); return result;
  }
  list() { return Object.values(this.state.movies); }
  get(id) { return this.state.movies[String(id)] || null; }
  upsertMany(movies) { return this.mutate(() => { for (const movie of movies) this.state.movies[String(movie.id)] = normalizeMovie({ ...this.state.movies[String(movie.id)], ...movie }); return movies.length; }); }
  setCursor(feed, page) { return this.mutate(() => { this.state.cursors[feed] = page; }); }
  setLastSync(date = new Date().toISOString()) { return this.mutate(() => { this.state.lastSyncAt = date; }); }
  setSources(id, sources) { return this.mutate(() => { const movie = this.get(id); if (!movie) return null; movie.sources = sources; movie.updatedAt = new Date().toISOString(); return movie; }); }
  setDubStatus(id, status, verified) { return this.mutate(() => { const movie = this.get(id); if (!movie) return null; movie.dubStatus = status; movie.dubVerified = Boolean(verified); movie.updatedAt = new Date().toISOString(); return movie; }); }
  metadata() { return { cursors: this.state.cursors, lastSyncAt: this.state.lastSyncAt, count: Object.keys(this.state.movies).length }; }
}
