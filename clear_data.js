import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'server/pml.db');

const db = new sqlite3.Database(dbPath);

console.log("Cleaning database...");

db.serialize(() => {
    // Delete all cases to start fresh
    db.run("DELETE FROM cases;", (err) => {
        if (err) console.error("Error clearing cases:", err.message);
        else console.log("All cases cleared successfully.");
    });

    // Optional: Reset logs too
    db.run("DELETE FROM users WHERE role = 'client';", (err) => {
        if (err) console.error("Error clearing client users:", err.message);
        else console.log("Old client users cleared.");
    });
});

db.close();
