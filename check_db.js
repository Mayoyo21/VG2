import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'server/pml.db');

const db = new sqlite3.Database(dbPath);

db.all("SELECT id, username, role, client_name FROM users", [], (err, rows) => {
    if (err) {
        console.error(err);
    } else {
        console.log("Users in DB:");
        console.table(rows);
    }

    db.all("SELECT DISTINCT client_name FROM cases", [], (err, caseRows) => {
        if (err) {
            console.error(err);
        } else {
            console.log("\nDistinct Client Names in Cases:");
            console.table(caseRows);
        }
        db.close();
    });
});
