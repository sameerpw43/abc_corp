const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// GET /api/interviews?project_id=X
router.get('/', authenticateToken, (req, res) => {
    try {
        const { project_id } = req.query;
        let interviews;
        if (project_id) {
            interviews = db.prepare(`
        SELECT i.*, t.name as trainee_name, t.email as trainee_email, p.name as project_name
        FROM interviews i
        JOIN trainees t ON t.id = i.trainee_id
        JOIN projects p ON p.id = i.project_id
        WHERE i.project_id = ?
        ORDER BY i.created_at DESC
      `).all(project_id);
        } else {
            interviews = db.prepare(`
        SELECT i.*, t.name as trainee_name, t.email as trainee_email, p.name as project_name
        FROM interviews i
        JOIN trainees t ON t.id = i.trainee_id
        JOIN projects p ON p.id = i.project_id
        ORDER BY i.created_at DESC
      `).all();
        }
        res.json(interviews);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/interviews
router.post('/', authenticateToken, (req, res) => {
    try {
        const { project_id, trainee_id, scheduled_date, notes } = req.body;
        if (!project_id || !trainee_id) return res.status(400).json({ error: 'project_id and trainee_id are required' });

        const result = db.prepare('INSERT INTO interviews (project_id, trainee_id, scheduled_date, notes) VALUES (?, ?, ?, ?)').run(project_id, trainee_id, scheduled_date || null, notes || null);
        const interview = db.prepare(`
      SELECT i.*, t.name as trainee_name FROM interviews i
      JOIN trainees t ON t.id = i.trainee_id WHERE i.id = ?
    `).get(result.lastInsertRowid);
        res.status(201).json(interview);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/interviews/:id
router.put('/:id', authenticateToken, (req, res) => {
    try {
        const { result, scheduled_date, notes } = req.body;
        db.prepare('UPDATE interviews SET result = COALESCE(?, result), scheduled_date = COALESCE(?, scheduled_date), notes = COALESCE(?, notes) WHERE id = ?')
            .run(result, scheduled_date, notes, req.params.id);

        // If shortlisted, update trainee project status
        if (result === 'shortlisted') {
            const interview = db.prepare('SELECT * FROM interviews WHERE id = ?').get(req.params.id);
            if (interview) {
                db.prepare('UPDATE project_trainees SET status = ? WHERE project_id = ? AND trainee_id = ?')
                    .run('shortlisted', interview.project_id, interview.trainee_id);
            }
        }

        const interview = db.prepare(`
      SELECT i.*, t.name as trainee_name FROM interviews i
      JOIN trainees t ON t.id = i.trainee_id WHERE i.id = ?
    `).get(req.params.id);
        res.json(interview);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/interviews/:id
router.delete('/:id', authenticateToken, (req, res) => {
    try {
        db.prepare('DELETE FROM interviews WHERE id = ?').run(req.params.id);
        res.json({ message: 'Interview deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
