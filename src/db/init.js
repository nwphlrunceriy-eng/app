import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { DB_PATH, initializeDatabase } from './database.js';

const reset = process.argv.includes('--reset');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);
initializeDatabase(db, { reset });

const stats = {
  admins: db.prepare('SELECT COUNT(*) AS c FROM admins').get().c,
  members: db.prepare('SELECT COUNT(*) AS c FROM members').get().c,
  books: db.prepare('SELECT COUNT(*) AS c FROM books').get().c,
  borrow_records: db.prepare('SELECT COUNT(*) AS c FROM borrow_records').get().c
};

console.log(`Database initialized at ${DB_PATH}`);
console.log('Row counts:', stats);
db.close();
