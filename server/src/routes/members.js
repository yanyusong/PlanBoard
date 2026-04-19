import { Router } from 'express';

export default function membersRouter(db) {
  const router = Router();

  router.get('/', (req, res) => {
    const rows = db.prepare('SELECT * FROM team_members ORDER BY id').all();
    res.json(rows);
  });

  router.post('/', (req, res) => {
    const { name, avatar_color } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });
    const { lastInsertRowid } = db.prepare(
      'INSERT INTO team_members (name, avatar_color) VALUES (?, ?)'
    ).run(name, avatar_color || '#8b5cf6');
    const row = db.prepare('SELECT * FROM team_members WHERE id = ?').get(lastInsertRowid);
    res.status(201).json(row);
  });

  router.put('/:id', (req, res) => {
    const { name, avatar_color } = req.body;
    db.prepare("UPDATE team_members SET name = COALESCE(?, name), avatar_color = COALESCE(?, avatar_color) WHERE id = ?")
      .run(name, avatar_color, Number(req.params.id));
    const row = db.prepare('SELECT * FROM team_members WHERE id = ?').get(Number(req.params.id));
    res.json(row);
  });

  router.delete('/:id', (req, res) => {
    db.prepare('DELETE FROM team_members WHERE id = ?').run(Number(req.params.id));
    res.status(204).send();
  });

  return router;
}
