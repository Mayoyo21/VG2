import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'server/pml.db');

const db = new sqlite3.Database(dbPath);

console.log("--- DB CHECK ---");

db.all("SELECT id, username, role, client_name FROM users", [], (err, rows) => {
    if (err) console.error(err);
    else {
        console.log("\nUsers:");
        console.log(JSON.stringify(rows, null, 2));
    }

    db.all("SELECT case_type, COUNT(*) as count FROM cases GROUP BY case_type", [], (err, rows) => {
        if (err) console.error(err);
        else {
            console.log("\nCase Types and Counts:");
            console.log(JSON.stringify(rows, null, 2));
        }

        db.all("SELECT id, ref_number, case_type, client_name FROM cases LIMIT 10", [], (err, rows) => {
            if (err) console.error(err);
            else {
                console.log("\nFirst 10 Cases:");
                console.log(JSON.stringify(rows, null, 2));
            }
            db.close();
        });
    });
});
