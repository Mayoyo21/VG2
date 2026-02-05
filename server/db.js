import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'pml.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error('Error opening database ' + dbPath, err);
    else {
        console.log('Connected to SQLite database at ' + dbPath);
        initDb();
    }
});

function initDb() {
    db.run(`CREATE TABLE IF NOT EXISTS cases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ref_number TEXT UNIQUE,
    case_type TEXT,
    client_name TEXT,
    status TEXT DEFAULT 'pending',
    candidate_first_name TEXT,
    candidate_last_name TEXT,
    target_name TEXT,
    country TEXT,
    timeline_days INTEGER,
    supporting_material TEXT,
    progress_data TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

    db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT CHECK(role IN ('admin', 'client')) NOT NULL,
    client_name TEXT,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

    db.run(`CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    case_id INTEGER,
    text TEXT,
    role TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (case_id) REFERENCES cases(id)
  )`);

    db.run(`CREATE TABLE IF NOT EXISTS clients (
    client_name TEXT PRIMARY KEY,
    client_address TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
}

// Wrapper to standardise async/await usage
export const query = (text, params = []) => {
    return new Promise((resolve, reject) => {
        // Detect query type
        const method = text.trim().toUpperCase().startsWith('SELECT') ? 'all' : 'run';

        db[method](text, params, function (err, rows) {
            if (err) reject(err);
            else {
                // For 'run', 'this' context contains changes/lastID
                if (method === 'run') resolve({ rows: [], lastID: this.lastID, changes: this.changes });
                else resolve({ rows });
            }
        });
    });
};

export default db;
