const FR_PROVIDER_FIELDS = ['flatrate', 'rent', 'buy', 'ads', 'free'];
export class EnrichmentService {
  constructor(tmdb) { this.tmdb = tmdb; }
  async enrich(movie) {
    if (movie.dubVerified) return movie;
    try {
      const [translations, details, providerData] = await Promise.all([
        this.tmdb.translations(movie.id), this.tmdb.details(movie.id), this.tmdb.providers(movie.id)
      ]);
      const frTranslation = (translations.translations || []).find(item => ['fr-FR','fr'].includes(item.iso_639_1) && (!item.iso_3166_1 || item.iso_3166_1 === 'FR'));
      const release = (details.release_dates?.results || []).find(item => item.iso_3166_1 === 'FR');
      const provider = providerData.results?.FR;
      const hasProvider = FR_PROVIDER_FIELDS.some(field => (provider?.[field] || []).length);
      const hasFrRelease = Boolean(release?.release_dates?.length);
      // TMDB has no dependable audio-track field. French localization plus French distribution is a signal to check, not proof of a dub.
      const hasFrenchAudioSignal = movie.original_language === 'fr' && hasFrRelease;
      return { ...movie, dubStatus: hasFrenchAudioSignal ? 'VF Available' : (frTranslation || hasFrRelease || hasProvider) ? 'FR Release / Check' : 'Dub Pending', dubVerified: false };
    } catch { return { ...movie, dubStatus: movie.original_language === 'fr' ? 'FR Release / Check' : 'Dub Pending', dubVerified: false }; }
  }
}
