import express from 'express';
import { query } from '../db.js';
import jwt from 'jsonwebtoken';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_key_change_in_prod';

// GET all cases (filtered by client if applicable)
router.get('/', async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
        if (err) return res.sendStatus(403);

        try {
            let sql = 'SELECT * FROM cases';
            let params = [];

            if (decoded.role === 'admin') {
                // Admin sees all
                console.log(`[AUTH] Admin access: ${decoded.username}`);
            } else if (decoded.role === 'client') {
                // Client sees own records
                sql += ' WHERE client_name = ?';
                params.push(decoded.client_name);
                console.log(`[AUTH] Client access: ${decoded.username} for client: ${decoded.client_name}`);
            } else {
                // Unknown role - deny access to all cases by default
                sql += ' WHERE 1=0';
                console.warn(`[AUTH] Unknown role access: ${decoded.role} for user: ${decoded.username}`);
            }

            sql += ' ORDER BY created_at DESC';

            const result = await query(sql, params);
            const cases = result.rows.map(c => {
                const progressData = c.progress_data ? JSON.parse(c.progress_data) : {};

                // Calculate average progress
                let numericProgress = 0;
                if (c.case_type === 'Background Check') {
                    const sections = ['education', 'employment', 'criminal', 'identity'];
                    const sectionScores = sections.map(s => progressData[s]?.progress || 0);
                    numericProgress = Math.round(sectionScores.reduce((a, b) => a + b, 0) / sections.length);
                } else if (c.case_type === 'Due Diligence') {
                    const sections = ['objectives', 'deliverables', 'entityInfo', 'financialHistory', 'legalLitigation', 'reputationAml'];
                    const sectionScores = sections.map(s => progressData[s]?.progress || 0);
                    numericProgress = Math.round(sectionScores.reduce((a, b) => a + b, 0) / (sections.length || 1));
                } else {
                    numericProgress = (c.status === 'completed' ? 100 : 0);
                }

                return {
                    ...c,
                    ...progressData, // Spread investigative sections into root for frontend
                    type: c.case_type,
                    progress: numericProgress,
                    detailedProgress: progressData,
                    refNumber: c.ref_number,
                    firstName: c.candidate_first_name,
                    familyName: c.candidate_last_name,
                    clientName: c.client_name,
                    targetName: c.target_name,
                    supportingMaterial: c.supporting_material,
                    timeline: c.timeline_days,
                    createdAt: c.created_at,
                    isFlagged: c.is_flagged || 0
                };
            });
            res.json(cases);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Server error' });
        }
    });
});

// POST new case
router.post('/', async (req, res) => {
    const {
        refNumber, type, clientName,
        firstName, familyName, targetName,
        country, timeline, supportingMaterial,
        progress, status
    } = req.body;

    try {
        const text = `
      INSERT INTO cases (
        ref_number, case_type, client_name, 
        candidate_first_name, candidate_last_name, target_name,
        country, timeline_days, supporting_material,
        progress_data, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
        // SQLite uses ? instead of $1
        const values = [
            refNumber, type, clientName,
            firstName, familyName, targetName,
            country, timeline, supportingMaterial,
            JSON.stringify(progress || {}), status || 'pending'
        ];

        // Run insert
        const result = await query(text, values);

        // SQLite doesn't support basic RETURNING in older versions or via some drivers easily, 
        // so we fetch the inserted row by lastID.
        const newCase = await query('SELECT * FROM cases WHERE id = ?', [result.lastID]);

        // Map for response
        const c = newCase.rows[0];
        res.status(201).json({
            ...c,
            refNumber: c.ref_number,
            firstName: c.candidate_first_name,
            familyName: c.candidate_last_name,
            clientName: c.client_name,
            targetName: c.target_name,
            supportingMaterial: c.supporting_material,
            timeline: c.timeline_days,
            createdAt: c.created_at,
            type: c.case_type,
            progress: JSON.parse(c.progress_data)
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Update case
router.put('/:id', async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
        if (err || decoded.role !== 'admin') return res.sendStatus(403);

        const caseId = req.params.id;
        const { status, progress, detailedProgress, supportingMaterial, ...rest } = req.body;

        try {
            // 1. Fetch current progress_data to merge
            const currentRes = await query('SELECT progress_data FROM cases WHERE id = ?', [caseId]);
            if (currentRes.rows.length === 0) return res.status(404).json({ error: 'Case not found' });

            let mergedProgress = currentRes.rows[0].progress_data ? JSON.parse(currentRes.rows[0].progress_data) : {};

            // 2. If detailedProgress is provided, merge it
            if (detailedProgress) {
                mergedProgress = { ...mergedProgress, ...detailedProgress };
            }

            // 3. Collect investigative sections from root (rest)
            const investigativeKeys = [
                'education', 'employment', 'criminal', 'identity',
                'objectives', 'deliverables', 'entityInfo', 'financialHistory', 'legalLitigation', 'reputationAml'
            ];

            investigativeKeys.forEach(key => {
                if (rest[key] !== undefined) {
                    mergedProgress[key] = rest[key];
                }
            });

            // 4. Update
            await query(
                `UPDATE cases SET 
                    status = COALESCE(?, status), 
                    progress_data = ?, 
                    supporting_material = COALESCE(?, supporting_material)
                WHERE id = ?`,
                [status || null, JSON.stringify(mergedProgress), supportingMaterial || null, caseId]
            );

            res.json({ message: 'Case updated', progress_data: mergedProgress });
        } catch (err) {
            console.error('[DATABASE ERROR]', err);
            res.status(500).json({ error: 'Server error' });
        }
    });
});

// Add log entry
router.post('/:id/logs', async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
        if (err) return res.sendStatus(403);

        const { text, role } = req.body;
        const caseId = req.params.id;

        try {
            await query(
                'INSERT INTO logs (case_id, text, role) VALUES (?, ?, ?)',
                [caseId, text, role]
            );
            res.status(201).json({ message: 'Log added' });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Server error' });
        }
    });
});

// Get all logs (for context initialization)
router.get('/logs', async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, async (err, decoded) => {
        if (err) return res.sendStatus(403);

        try {
            // If client, only fetch logs for THEIR cases
            let sql = 'SELECT logs.* FROM logs';
            let params = [];

            if (decoded.role === 'client') {
                sql += ' JOIN cases ON logs.case_id = cases.id WHERE cases.client_name = ?';
                params.push(decoded.client_name);
            }

            sql += ' ORDER BY timestamp DESC';
            const result = await query(sql, params);

            // Map to frontend format
            const logs = result.rows.map(l => ({
                id: l.id.toString(),
                caseId: l.case_id,
                text: l.text,
                role: l.role,
                timestamp: l.timestamp
            }));

            res.json(logs);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Server error' });
        }
    });
});

export default router;
