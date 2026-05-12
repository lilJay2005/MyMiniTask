import * as SQLite from 'expo-sqlite';

export type TaskStatus = 'Pending' | 'In Progress' | 'Done';

export type Task = {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
};

type TaskInsertInput = Omit<Task, 'id'>;

const dbPromise = SQLite.openDatabaseAsync('tasks.db');
let initialized = false;

async function getDatabase() {
  const db = await dbPromise;

  if (!initialized) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        status TEXT NOT NULL
      );
    `);
    initialized = true;
  }

  return db;
}

export async function getAllTasks() {
  const db = await getDatabase();
  return db.getAllAsync<Task>('SELECT id, title, description, status FROM tasks ORDER BY id DESC;');
}

export async function getTaskById(id: number) {
  const db = await getDatabase();
  return db.getFirstAsync<Task>(
    'SELECT id, title, description, status FROM tasks WHERE id = ?;',
    id,
  );
}

export async function addTask(input: TaskInsertInput) {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO tasks (title, description, status) VALUES (?, ?, ?);',
    input.title,
    input.description,
    input.status,
  );
  return result.lastInsertRowId;
}

export async function deleteTask(id: number) {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM tasks WHERE id = ?;', id);
}
