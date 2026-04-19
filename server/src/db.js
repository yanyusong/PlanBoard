import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dbPath = join(__dirname, '..', 'data.db');

// Remove existing DB to allow fresh init on each dev start
if (process.env.NODE_ENV !== 'production' && fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
}

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    color TEXT DEFAULT '#3b82f6',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS team_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    avatar_color TEXT DEFAULT '#8b5cf6',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    assignee_id INTEGER,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    priority TEXT DEFAULT 'medium',
    status TEXT DEFAULT 'pending',
    depends_on INTEGER,
    sort_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (assignee_id) REFERENCES team_members(id) ON DELETE SET NULL,
    FOREIGN KEY (depends_on) REFERENCES tasks(id) ON DELETE SET NULL
  );
`);

// Seed demo data
const seedProjects = [
  { name: '项目A', color: '#3b82f6' },
  { name: '项目B', color: '#10b981' },
];
const seedMembers = [
  { name: '张工', avatar_color: '#f59e0b' },
  { name: '李工', avatar_color: '#ef4444' },
  { name: '王工', avatar_color: '#8b5cf6' },
  { name: '小红', avatar_color: '#ec4899' },
];

const insertProject = db.prepare('INSERT INTO projects (name, color) VALUES (?, ?)');
const insertMember = db.prepare('INSERT INTO team_members (name, avatar_color) VALUES (?, ?)');
const insertTask = db.prepare(`
  INSERT INTO tasks (project_id, assignee_id, title, start_date, end_date, priority, sort_order)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const today = new Date();
const fmt = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };

const p1 = insertProject.run(seedProjects[0].name, seedProjects[0].color).lastInsertRowid;
const p2 = insertProject.run(seedProjects[1].name, seedProjects[1].color).lastInsertRowid;

const m1 = insertMember.run(seedMembers[0].name, seedMembers[0].avatar_color).lastInsertRowid;
const m2 = insertMember.run(seedMembers[1].name, seedMembers[1].avatar_color).lastInsertRowid;
const m3 = insertMember.run(seedMembers[2].name, seedMembers[2].avatar_color).lastInsertRowid;
const m4 = insertMember.run(seedMembers[3].name, seedMembers[3].avatar_color).lastInsertRowid;

// Tasks for Project A
insertTask.run(p1, m1, '需求分析', fmt(addDays(today, -7)), fmt(addDays(today, -2)), 'high', 0);
insertTask.run(p1, m2, 'UI 设计', fmt(addDays(today, -5)), fmt(addDays(today, 2)), 'medium', 1);
insertTask.run(p1, m1, '前端开发', fmt(addDays(today, -2)), fmt(addDays(today, 8)), 'high', 2);
insertTask.run(p1, m3, '后端开发', fmt(addDays(today, -3)), fmt(addDays(today, 7)), 'high', 3);
insertTask.run(p1, m4, '测试', fmt(addDays(today, 5)), fmt(addDays(today, 12)), 'medium', 4);
insertTask.run(p1, m2, '文档编写', fmt(addDays(today, 8)), fmt(addDays(today, 14)), 'low', 5);

// Tasks for Project B
insertTask.run(p2, m3, '架构设计', fmt(addDays(today, -5)), fmt(addDays(today, 1)), 'high', 0);
insertTask.run(p2, m4, '核心模块', fmt(addDays(today, -2)), fmt(addDays(today, 10)), 'high', 1);
insertTask.run(p2, m1, '集成测试', fmt(addDays(today, 7)), fmt(addDays(today, 15)), 'medium', 2);
insertTask.run(p2, m3, '性能优化', fmt(addDays(today, 10)), fmt(addDays(today, 18)), 'low', 3);

export default db;
