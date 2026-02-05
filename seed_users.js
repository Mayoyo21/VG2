import sqlite3 from 'sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'server/pml.db');

const db = new sqlite3.Database(dbPath);

async function seed() {
    try {
        console.log('Starting seed...');

        await new Promise((resolve, reject) => {
            db.run(`CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT CHECK(role IN ('admin', 'client')) NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`, (err) => err ? reject(err) : resolve());
        });

        const adminPass = await bcrypt.hash('admin123', 10);
        const clientPass = await bcrypt.hash('client123', 10);

        await new Promise((resolve, reject) => {
            db.run(`INSERT OR REPLACE INTO users (username, password_hash, role) VALUES (?, ?, ?)`,
                ['admin', adminPass, 'admin'],
                (err) => err ? reject(err) : resolve()
            );
        });
        console.log('Admin seeded (admin/admin123)');

        await new Promise((resolve, reject) => {
            db.run(`INSERT OR REPLACE INTO users (username, password_hash, role) VALUES (?, ?, ?)`,
                ['client', clientPass, 'client'],
                (err) => err ? reject(err) : resolve()
            );
        });
        console.log('Client seeded (client/client123)');

        db.close();
    } catch (err) {
        console.error('Seed failed:', err);
    }
}

seed();
