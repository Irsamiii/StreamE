export function syncController(worker) {
  return async (req, res, next) => {
    try { res.json(await worker.sync()); } catch (error) { next(error); }
  };
}
