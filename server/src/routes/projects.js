import { Router } from 'express';

export default function projectsRouter(db) {
  const router = Router();

  router.get('/', (req, res) => {
    const rows = db.prepare('SELECT * FROM projects ORDER BY id').all();
    res.json(rows);
  });

  router.post('/', (req, res) => {
    const { name, color } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });
    const { lastInsertRowid } = db.prepare(
      'INSERT INTO projects (name, color) VALUES (?, ?)'
    ).run(name, color || '#3b82f6');
    const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(lastInsertRowid);
    res.status(201).json(row);
  });

  router.put('/:id', (req, res) => {
    const { name, color } = req.body;
    db.prepare("UPDATE projects SET name = COALESCE(?, name), color = COALESCE(?, color), updated_at = datetime('now') WHERE id = ?")
      .run(name, color, Number(req.params.id));
    const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(Number(req.params.id));
    res.json(row);
  });

  router.delete('/:id', (req, res) => {
    db.prepare('DELETE FROM projects WHERE id = ?').run(Number(req.params.id));
    res.status(204).send();
  });

  return router;
}
