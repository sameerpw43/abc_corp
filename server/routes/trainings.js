const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// GET /api/trainings?project_id=X
router.get('/', authenticateToken, (req, res) => {
    try {
        const { project_id } = req.query;
        let trainings;
        if (project_id) {
            trainings = db.prepare(`
        SELECT t.*, v.name as vendor_name, p.name as project_name
        FROM trainings t
        LEFT JOIN vendors v ON v.id = t.vendor_id
        LEFT JOIN projects p ON p.id = t.project_id
        WHERE t.project_id = ?
        ORDER BY t.created_at DESC
      `).all(project_id);
        } else {
            trainings = db.prepare(`
        SELECT t.*, v.name as vendor_name, p.name as project_name
        FROM trainings t
        LEFT JOIN vendors v ON v.id = t.vendor_id
        LEFT JOIN projects p ON p.id = t.project_id
        ORDER BY t.created_at DESC
      `).all();
        }
        res.json(trainings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/trainings
router.post('/', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        const { project_id, type, vendor_id, paid_by } = req.body;
        if (!project_id || !type) return res.status(400).json({ error: 'project_id and type are required' });
        if (!['computer', 'business', 'logic'].includes(type)) return res.status(400).json({ error: 'Invalid training type' });

        const result = db.prepare('INSERT INTO trainings (project_id, type, vendor_id, paid_by) VALUES (?, ?, ?, ?)').run(project_id, type, vendor_id || null, paid_by || 'abc');
        const training = db.prepare(`
      SELECT t.*, v.name as vendor_name FROM trainings t
      LEFT JOIN vendors v ON v.id = t.vendor_id
      WHERE t.id = ?
    `).get(result.lastInsertRowid);
        res.status(201).json(training);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/trainings/:id
router.put('/:id', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        const { type, vendor_id, paid_by, status } = req.body;
        db.prepare(`UPDATE trainings SET type = COALESCE(?, type), vendor_id = COALESCE(?, vendor_id),
      paid_by = COALESCE(?, paid_by), status = COALESCE(?, status) WHERE id = ?`)
            .run(type, vendor_id, paid_by, status, req.params.id);
        const training = db.prepare('SELECT * FROM trainings WHERE id = ?').get(req.params.id);
        if (!training) return res.status(404).json({ error: 'Training not found' });
        res.json(training);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/trainings/:id
router.delete('/:id', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        db.prepare('DELETE FROM trainings WHERE id = ?').run(req.params.id);
        res.json({ message: 'Training deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/trainings/:id/enroll - Enroll trainee
router.post('/:id/enroll', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        const { trainee_id } = req.body;
        if (!trainee_id) return res.status(400).json({ error: 'trainee_id is required' });
        db.prepare('INSERT INTO training_enrollments (training_id, trainee_id) VALUES (?, ?)').run(req.params.id, trainee_id);
        res.status(201).json({ message: 'Trainee enrolled' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/trainings/:id/enroll/:traineeId - Update enrollment status
router.put('/:id/enroll/:traineeId', authenticateToken, (req, res) => {
    try {
        const { status, certified } = req.body;
        db.prepare('UPDATE training_enrollments SET status = COALESCE(?, status), certified = COALESCE(?, certified) WHERE training_id = ? AND trainee_id = ?')
            .run(status, certified, req.params.id, req.params.traineeId);
        res.json({ message: 'Enrollment updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/trainings/:id/enrollments
router.get('/:id/enrollments', authenticateToken, (req, res) => {
    try {
        const enrollments = db.prepare(`
      SELECT te.*, t.name as trainee_name, t.email as trainee_email
      FROM training_enrollments te
      JOIN trainees t ON t.id = te.trainee_id
      WHERE te.training_id = ?
    `).all(req.params.id);
        res.json(enrollments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
