import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'server/pml.db');

const db = new sqlite3.Database(dbPath);

console.log('--- CLIENT ISOLATION AUDIT ---');

db.all('SELECT username, client_name FROM users WHERE role = "client"', [], (err, users) => {
    if (err) { console.error(err); return; }

    console.log('\nUsers (role=client):');
    users.forEach(u => {
        console.log(`User: [${u.username}] -> Client Name: [${u.client_name}]`);
    });

    db.all('SELECT DISTINCT client_name FROM cases', [], (err, cases) => {
        if (err) { console.error(err); return; }

        console.log('\nDistinct Client Names in Cases:');
        cases.forEach(c => {
            console.log(`Case Client: [${c.client_name}]`);
        });

        console.log('\n--- MATCH CHECK ---');
        users.forEach(u => {
            const match = cases.find(c => c.client_name === u.client_name);
            if (match) {
                console.log(`✅ MATCH FOUND: User [${u.username}] matches cases with [${u.client_name}]`);
            } else {
                console.log(`❌ NO MATCH: User [${u.username}] has client [${u.client_name}] but no cases found with that EXACT name.`);
            }
        });

        db.close();
    });
});
