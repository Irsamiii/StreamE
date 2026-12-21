export function moviesController(repository) {
  return {
    list(req, res) {
      const { q = '', genre = '', status = '', page = '1', limit = '100' } = req.query;
      const size = Math.min(Math.max(Number(limit) || 100, 1), 500), offset = (Math.max(Number(page) || 1, 1) - 1) * size;
      let movies = repository.list();
      if (q) movies = movies.filter(movie => `${movie.title} ${movie.original_title}`.toLowerCase().includes(String(q).toLowerCase()));
      if (genre) movies = movies.filter(movie => movie.genre === genre);
      if (status) movies = movies.filter(movie => movie.dubStatus === status);
      movies.sort((a,b) => (b.release_date || '').localeCompare(a.release_date || ''));
      res.json({ movies: movies.slice(offset, offset + size), page: Math.floor(offset / size) + 1, limit: size, total: movies.length, metadata: repository.metadata() });
    },
    get(req, res) { const movie = repository.get(req.params.id); if (!movie) return res.status(404).json({ error:'Movie not found' }); res.json(movie); },
    async sources(req, res) {
      const movie = repository.get(req.params.id); if (!movie) return res.status(404).json({ error:'Movie not found' });
      if (!Array.isArray(req.body.sources)) return res.status(400).json({ error:'sources must be an array' });
      for (const source of req.body.sources) {
        try { const url = new URL(source.url); if (!['http:', 'https:'].includes(url.protocol)) throw new Error(); }
        catch { return res.status(400).json({ error:'Each source needs a valid HTTP(S) URL' }); }
      }
      const updated = await repository.setSources(req.params.id, req.body.sources.map(source => ({ url:source.url, type:source.type || 'Trailer', verified:Boolean(source.verified) })));
      res.json(updated);
    },
    async dub(req, res) {
      const { status, verified = false } = req.body;
      if (!['VF Available','FR Release / Check','Dub Pending','Subtitles Only'].includes(status)) return res.status(400).json({ error:'Invalid dub status' });
      const movie = await repository.setDubStatus(req.params.id, status, verified);
      if (!movie) return res.status(404).json({ error:'Movie not found' });
      res.json(movie);
    }
  };
}
