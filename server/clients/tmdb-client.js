const BASE = 'https://api.themoviedb.org/3';
export class TmdbClient {
  constructor(key) { this.key = key; }
  async get(path, params = {}) {
    if (!this.key) throw new Error('TMDB_API_KEY is not configured');
    const query = new URLSearchParams({ api_key: this.key, language: 'fr-FR', ...params });
    const response = await fetch(`${BASE}${path}?${query}`);
    if (!response.ok) throw new Error(`TMDB ${response.status} for ${path}`);
    return response.json();
  }
  discover(page) { return this.get('/discover/movie', { region:'FR', with_release_type:'2|3', sort_by:'release_date.desc', page:String(page) }); }
  popular(page) { return this.get('/movie/popular', { region:'FR', page:String(page) }); }
  nowPlaying(page) { return this.get('/movie/now_playing', { region:'FR', page:String(page) }); }
  upcoming(page) { return this.get('/movie/upcoming', { region:'FR', page:String(page) }); }
  details(id) { return this.get(`/movie/${id}`, { append_to_response:'release_dates' }); }
  translations(id) { return this.get(`/movie/${id}/translations`); }
  providers(id) { return this.get(`/movie/${id}/watch/providers`); }
}
