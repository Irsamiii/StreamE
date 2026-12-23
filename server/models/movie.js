export const DUB_STATUSES = ['VF Available', 'FR Release / Check', 'Dub Pending', 'Subtitles Only'];

export function normalizeMovie(movie) {
  const originalLanguage = movie.original_language || '';
  return {
    id: String(movie.id), tmdbId: Number(movie.id), title: movie.title || movie.original_title || 'Untitled',
    original_title: movie.original_title || movie.title || '', release_date: movie.release_date || '',
    genre: movie.genre || 'Other', genre_ids: movie.genre_ids || [], original_language: originalLanguage,
    overview: movie.overview || '', poster: movie.poster || (movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : ''),
    dubStatus: movie.dubStatus || (originalLanguage === 'fr' ? 'VF Available' : 'Dub Pending'), dubVerified: Boolean(movie.dubVerified),
    sources: Array.isArray(movie.sources) ? movie.sources : [], updatedAt: movie.updatedAt || new Date().toISOString()
  };
}
