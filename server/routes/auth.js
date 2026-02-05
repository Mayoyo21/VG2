import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../db.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_key_change_in_prod';

// Register (for admin user management)
router.post('/register', async (req, res) => {
    const { username, password, role, client_name, clientName } = req.body;
    const effectiveClientName = client_name || clientName || null;
    const lowerUsername = username.toLowerCase();

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(lowerUsername)) {
        return res.status(400).json({ error: 'Username must be a valid email address' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await query('INSERT INTO users (username, password_hash, role, client_name) VALUES (?, ?, ?, ?)', [lowerUsername, hashedPassword, role, effectiveClientName]);
        res.status(201).json({ message: 'User created' });
    } catch (err) {
        console.error('Registration error:', err);
        res.status(500).json({ error: 'Error creating user' });
    }
});

// Login
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const lowerUsername = username.toLowerCase();
    try {
        const result = await query('SELECT * FROM users WHERE username = ?', [lowerUsername]);
        const user = result.rows[0];

        if (!user) return res.status(400).json({ error: 'User not found' });

        // Handle inactive accounts
        if (user.is_active === 0) {
            return res.status(403).json({ error: 'Kindly Contact PML Africa' });
        }

        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) return res.status(400).json({ error: 'Invalid password' });

        const token = jwt.sign({ id: user.id, role: user.role, client_name: user.client_name }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ token, role: user.role, username: user.username, client_name: user.client_name });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get Current User (Verify Token)
router.get('/me', async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) return res.sendStatus(403);
        res.json(decoded);
    });
});

// List Users (Admin Only)
router.get('/users', async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
        if (err || decoded.role !== 'admin') return res.sendStatus(403);

        try {
            const result = await query('SELECT id, username, role, client_name, is_active, created_at FROM users');
            res.json(result.rows);
        } catch (err) {
            res.status(500).json({ error: 'Server error' });
        }
    });
});

// Update User (Admin Only)
router.put('/users/:id', async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
        if (err || decoded.role !== 'admin') return res.sendStatus(403);

        const { username, role, client_name, clientName } = req.body;
        const effectiveClientName = client_name || clientName || null;
        const lowerUsername = username.toLowerCase();

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(lowerUsername)) {
            return res.status(400).json({ error: 'Username must be a valid email address' });
        }

        try {
            await query(
                'UPDATE users SET username = ?, role = ?, client_name = ? WHERE id = ?',
                [lowerUsername, role, effectiveClientName, req.params.id]
            );
            res.json({ message: 'User updated successfully' });
        } catch (err) {
            console.error('Update error:', err);
            res.status(500).json({ error: 'Server error or duplicate email' });
        }
    });
});

// Deactivate User (Admin Only)
router.patch('/users/:id/deactivate', async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
        if (err || decoded.role !== 'admin') return res.sendStatus(403);

        try {
            await query('UPDATE users SET is_active = 0 WHERE id = ?', [req.params.id]);
            res.json({ message: 'User deactivated' });
        } catch (err) {
            res.status(500).json({ error: 'Server error' });
        }
    });
});

// Get Unique Client Names (Admin Only)
router.get('/clients', async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
        if (err || decoded.role !== 'admin') return res.sendStatus(403);

        try {
            const result = await query('SELECT DISTINCT client_name FROM users WHERE role = "client" AND client_name IS NOT NULL AND client_name != ""');
            res.json(result.rows.map(r => r.client_name));
        } catch (err) {
            res.status(500).json({ error: 'Server error' });
        }
    });
});

// Get Client Details (Admin Only)
router.get('/clients/details', async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
        if (err || decoded.role !== 'admin') return res.sendStatus(403);

        try {
            const result = await query('SELECT * FROM clients');
            res.json(result.rows);
        } catch (err) {
            res.status(500).json({ error: 'Server error' });
        }
    });
});

// Update Client Detail (Admin Only)
router.put('/clients/details', async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
        if (err || decoded.role !== 'admin') return res.sendStatus(403);

        const { client_name, client_address } = req.body;
        if (!client_name) return res.status(400).json({ error: 'Client name is required' });

        try {
            await query(
                'INSERT INTO clients (client_name, client_address, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(client_name) DO UPDATE SET client_address = EXCLUDED.client_address, updated_at = CURRENT_TIMESTAMP',
                [client_name, client_address]
            );
            res.json({ message: 'Client details updated' });
        } catch (err) {
            console.error('DATABASE ERROR:', err);
            res.status(500).json({ error: `Server error: ${err.message}` });
        }
    });
});

export default router;
