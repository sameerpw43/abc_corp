const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// GET /api/projects
router.get('/', authenticateToken, (req, res) => {
    try {
        let projects;
        if (req.user.role === 'account_manager') {
            projects = db.prepare(`
        SELECT p.*, c.name as client_name, u.name as manager_name
        FROM projects p
        LEFT JOIN clients c ON c.id = p.client_id
        LEFT JOIN users u ON u.id = p.account_manager_id
        ORDER BY p.created_at DESC
      `).all();
        } else {
            projects = db.prepare(`
        SELECT p.*, c.name as client_name, u.name as manager_name
        FROM projects p
        LEFT JOIN clients c ON c.id = p.client_id
        LEFT JOIN users u ON u.id = p.account_manager_id
        JOIN client_contacts cc ON cc.client_id = p.client_id
        WHERE cc.user_id = ?
        ORDER BY p.created_at DESC
      `).all(req.user.id);
        }
        res.json(projects);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/projects/:id
router.get('/:id', authenticateToken, (req, res) => {
    try {
        const project = db.prepare(`
      SELECT p.*, c.name as client_name, u.name as manager_name
      FROM projects p
      LEFT JOIN clients c ON c.id = p.client_id
      LEFT JOIN users u ON u.id = p.account_manager_id
      WHERE p.id = ?
    `).get(req.params.id);
        if (!project) return res.status(404).json({ error: 'Project not found' });

        const trainees = db.prepare(`
      SELECT pt.*, t.name as trainee_name, t.email as trainee_email
      FROM project_trainees pt
      JOIN trainees t ON t.id = pt.trainee_id
      WHERE pt.project_id = ?
    `).all(req.params.id);

        const trainings = db.prepare(`
      SELECT tr.*, v.name as vendor_name
      FROM trainings tr
      LEFT JOIN vendors v ON v.id = tr.vendor_id
      WHERE tr.project_id = ?
    `).all(req.params.id);

        const interviews = db.prepare(`
      SELECT i.*, t.name as trainee_name
      FROM interviews i
      JOIN trainees t ON t.id = i.trainee_id
      WHERE i.project_id = ?
    `).all(req.params.id);

        const offers = db.prepare(`
      SELECT o.*, t.name as trainee_name
      FROM offers o
      JOIN trainees t ON t.id = o.trainee_id
      WHERE o.project_id = ?
    `).all(req.params.id);

        const workflow = db.prepare('SELECT * FROM workflows WHERE project_id = ?').get(req.params.id);

        res.json({ ...project, trainees, trainings, interviews, offers, workflow });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/projects
router.post('/', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        const { client_id, name, type, account_manager_id } = req.body;
        if (!client_id || !name || !type) return res.status(400).json({ error: 'client_id, name, and type are required' });
        if (!['on-site', 'off-site'].includes(type)) return res.status(400).json({ error: 'Type must be on-site or off-site' });

        const result = db.prepare('INSERT INTO projects (client_id, name, type, account_manager_id) VALUES (?, ?, ?, ?)').run(client_id, name, type, account_manager_id || req.user.id);
        const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(result.lastInsertRowid);
        res.status(201).json(project);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/projects/:id
router.put('/:id', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        const { name, type, status, account_manager_id, client_id } = req.body;
        db.prepare(`UPDATE projects SET
      name = COALESCE(?, name),
      type = COALESCE(?, type),
      status = COALESCE(?, status),
      account_manager_id = COALESCE(?, account_manager_id),
      client_id = COALESCE(?, client_id)
      WHERE id = ?`).run(name, type, status, account_manager_id, client_id, req.params.id);
        const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
        if (!project) return res.status(404).json({ error: 'Project not found' });
        res.json(project);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/projects/:id
router.delete('/:id', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        const result = db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id);
        if (result.changes === 0) return res.status(404).json({ error: 'Project not found' });
        res.json({ message: 'Project deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/projects/:id/trainees - Assign trainee to project
router.post('/:id/trainees', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        const { trainee_id } = req.body;
        if (!trainee_id) return res.status(400).json({ error: 'trainee_id is required' });
        db.prepare('INSERT INTO project_trainees (project_id, trainee_id) VALUES (?, ?)').run(req.params.id, trainee_id);
        res.status(201).json({ message: 'Trainee assigned to project' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/projects/:id/trainees/:traineeId
router.put('/:id/trainees/:traineeId', authenticateToken, (req, res) => {
    try {
        const { status } = req.body;
        db.prepare('UPDATE project_trainees SET status = ? WHERE project_id = ? AND trainee_id = ?').run(status, req.params.id, req.params.traineeId);
        res.json({ message: 'Trainee status updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
