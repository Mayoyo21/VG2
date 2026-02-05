import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'server/pml.db');

const db = new sqlite3.Database(dbPath);

console.log('Starting migration to lowercase all usernames...');

db.all('SELECT id, username FROM users', [], (err, rows) => {
    if (err) {
        console.error('Error fetching users:', err);
        process.exit(1);
    }

    let completed = 0;
    const toUpdate = rows.filter(r => r.username && r.username !== r.username.toLowerCase());

    if (toUpdate.length === 0) {
        console.log('No users need updating.');
        db.close();
        process.exit(0);
    }

    toUpdate.forEach(user => {
        const lowerUsername = user.username.toLowerCase();
        db.run('UPDATE users SET username = ? WHERE id = ?', [lowerUsername, user.id], (updErr) => {
            if (updErr) {
                console.error(`Error updating user ${user.username}:`, updErr);
            } else {
                console.log(`Updated: ${user.username} -> ${lowerUsername}`);
            }
            completed++;
            if (completed === toUpdate.length) {
                console.log('Migration completed successfully.');
                db.close();
            }
        });
    });
});
