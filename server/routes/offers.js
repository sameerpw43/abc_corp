const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// GET /api/offers?project_id=X
router.get('/', authenticateToken, (req, res) => {
    try {
        const { project_id } = req.query;
        let offers;
        if (project_id) {
            offers = db.prepare(`
        SELECT o.*, t.name as trainee_name, t.email as trainee_email, p.name as project_name
        FROM offers o
        JOIN trainees t ON t.id = o.trainee_id
        JOIN projects p ON p.id = o.project_id
        WHERE o.project_id = ?
        ORDER BY o.created_at DESC
      `).all(project_id);
        } else {
            offers = db.prepare(`
        SELECT o.*, t.name as trainee_name, t.email as trainee_email, p.name as project_name
        FROM offers o
        JOIN trainees t ON t.id = o.trainee_id
        JOIN projects p ON p.id = o.project_id
        ORDER BY o.created_at DESC
      `).all();
        }
        res.json(offers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/offers
router.post('/', authenticateToken, (req, res) => {
    try {
        const { interview_id, trainee_id, project_id, offer_date } = req.body;
        if (!trainee_id || !project_id) return res.status(400).json({ error: 'trainee_id and project_id are required' });

        const result = db.prepare('INSERT INTO offers (interview_id, trainee_id, project_id, offer_date) VALUES (?, ?, ?, ?)').run(interview_id || null, trainee_id, project_id, offer_date || new Date().toISOString().split('T')[0]);

        // Update project trainee status
        db.prepare('UPDATE project_trainees SET status = ? WHERE project_id = ? AND trainee_id = ?').run('offered', project_id, trainee_id);

        const offer = db.prepare(`
      SELECT o.*, t.name as trainee_name FROM offers o
      JOIN trainees t ON t.id = o.trainee_id WHERE o.id = ?
    `).get(result.lastInsertRowid);
        res.status(201).json(offer);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/offers/:id
router.put('/:id', authenticateToken, (req, res) => {
    try {
        const { status } = req.body;
        db.prepare('UPDATE offers SET status = ? WHERE id = ?').run(status, req.params.id);

        const offer = db.prepare('SELECT * FROM offers WHERE id = ?').get(req.params.id);
        if (offer && status === 'accepted') {
            db.prepare('UPDATE project_trainees SET status = ? WHERE project_id = ? AND trainee_id = ?').run('hired', offer.project_id, offer.trainee_id);
            db.prepare('UPDATE trainees SET status = ? WHERE id = ?').run('hired', offer.trainee_id);
        }

        res.json(offer);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/offers/:id
router.delete('/:id', authenticateToken, (req, res) => {
    try {
        db.prepare('DELETE FROM offers WHERE id = ?').run(req.params.id);
        res.json({ message: 'Offer deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
