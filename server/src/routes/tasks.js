import { Router } from 'express';

export default function tasksRouter(db) {
  const router = Router();

  router.get('/', (req, res) => {
    const rows = db.prepare('SELECT * FROM tasks ORDER BY project_id, sort_order').all();
    res.json(rows);
  });

  router.post('/', (req, res) => {
    const { project_id, assignee_id, title, description, start_date, end_date, priority, status, depends_on, sort_order } = req.body;
    if (!project_id || !title || !start_date || !end_date) {
      return res.status(400).json({ error: 'project_id, title, start_date, end_date are required' });
    }
    const { lastInsertRowid } = db.prepare(
      'INSERT INTO tasks (project_id, assignee_id, title, description, start_date, end_date, priority, status, depends_on, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(project_id, assignee_id || null, title, description || '', start_date, end_date, priority || 'medium', status || 'pending', depends_on || null, sort_order || 0);
    const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(lastInsertRowid);
    res.status(201).json(row);
  });

  router.put('/:id', (req, res) => {
    const { title, description, start_date, end_date, project_id, assignee_id, priority, status, depends_on, sort_order } = req.body;
    db.prepare(`
      UPDATE tasks SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        start_date = COALESCE(?, start_date),
        end_date = COALESCE(?, end_date),
        project_id = COALESCE(?, project_id),
        assignee_id = COALESCE(?, assignee_id),
        priority = COALESCE(?, priority),
        status = COALESCE(?, status),
        depends_on = COALESCE(?, depends_on),
        sort_order = COALESCE(?, sort_order),
        updated_at = datetime('now')
      WHERE id = ?
    `).run(title, description, start_date, end_date, project_id, assignee_id, priority, status, depends_on, sort_order, Number(req.params.id));
    const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(Number(req.params.id));
    res.json(row);
  });

  router.delete('/:id', (req, res) => {
    db.prepare('DELETE FROM tasks WHERE id = ?').run(Number(req.params.id));
    res.status(204).send();
  });

  return router;
}
