const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// GET /api/trainees
router.get('/', authenticateToken, (req, res) => {
    try {
        const trainees = db.prepare('SELECT * FROM trainees ORDER BY created_at DESC').all();
        res.json(trainees);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/trainees/:id
router.get('/:id', authenticateToken, (req, res) => {
    try {
        const trainee = db.prepare('SELECT * FROM trainees WHERE id = ?').get(req.params.id);
        if (!trainee) return res.status(404).json({ error: 'Trainee not found' });

        const projects = db.prepare(`
      SELECT pt.*, p.name as project_name, p.type as project_type
      FROM project_trainees pt
      JOIN projects p ON p.id = pt.project_id
      WHERE pt.trainee_id = ?
    `).all(req.params.id);

        const enrollments = db.prepare(`
      SELECT te.*, t.type as training_type, t.project_id, v.name as vendor_name
      FROM training_enrollments te
      JOIN trainings t ON t.id = te.training_id
      LEFT JOIN vendors v ON v.id = t.vendor_id
      WHERE te.trainee_id = ?
    `).all(req.params.id);

        const interviews = db.prepare('SELECT * FROM interviews WHERE trainee_id = ?').all(req.params.id);
        const offers = db.prepare('SELECT * FROM offers WHERE trainee_id = ?').all(req.params.id);

        res.json({ ...trainee, projects, enrollments, interviews, offers });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/trainees
router.post('/', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        const { name, email, phone } = req.body;
        if (!name) return res.status(400).json({ error: 'Trainee name is required' });
        const result = db.prepare('INSERT INTO trainees (name, email, phone) VALUES (?, ?, ?)').run(name, email || null, phone || null);
        const trainee = db.prepare('SELECT * FROM trainees WHERE id = ?').get(result.lastInsertRowid);
        res.status(201).json(trainee);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/trainees/:id
router.put('/:id', authenticateToken, (req, res) => {
    try {
        const { name, email, phone, status } = req.body;
        db.prepare('UPDATE trainees SET name = COALESCE(?, name), email = COALESCE(?, email), phone = COALESCE(?, phone), status = COALESCE(?, status) WHERE id = ?')
            .run(name, email, phone, status, req.params.id);
        const trainee = db.prepare('SELECT * FROM trainees WHERE id = ?').get(req.params.id);
        if (!trainee) return res.status(404).json({ error: 'Trainee not found' });
        res.json(trainee);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/trainees/:id
router.delete('/:id', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        db.prepare('DELETE FROM trainees WHERE id = ?').run(req.params.id);
        res.json({ message: 'Trainee deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
