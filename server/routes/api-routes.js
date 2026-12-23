import { Router } from 'express';
import { moviesController } from '../controllers/movies-controller.js';
import { syncController } from '../controllers/sync-controller.js';
export function apiRoutes(repository, worker) {
  const router = Router(), movies = moviesController(repository);
  router.get('/movies', movies.list); router.get('/movies/:id', movies.get);
  router.post('/movies/:id/sources', movies.sources); router.patch('/movies/:id/dub-status', movies.dub);
  router.post('/sync', syncController(worker)); router.get('/sync/status', (req,res) => res.json(repository.metadata()));
  return router;
}
