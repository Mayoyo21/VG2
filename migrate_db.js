import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'server/pml.db');

const db = new sqlite3.Database(dbPath);

db.run("ALTER TABLE users ADD COLUMN client_name TEXT;", (err) => {
    if (err) {
        if (err.message.includes('duplicate column name')) {
            console.log("Column client_name already exists.");
        } else {
            console.error("Migration failed:", err.message);
        }
    } else {
        console.log("Column client_name added successfully.");
    }
    db.close();
});
