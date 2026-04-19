import express from 'express';
import cors from 'cors';
import projectsRouter from './routes/projects.js';
import membersRouter from './routes/members.js';
import tasksRouter from './routes/tasks.js';
import exportRouter from './routes/export.js';
import db from './db.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.use('/api/projects', projectsRouter(db));
app.use('/api/members', membersRouter(db));
app.use('/api/tasks', tasksRouter(db));
app.use('/api/export', exportRouter(db));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
