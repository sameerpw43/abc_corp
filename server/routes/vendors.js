const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// GET /api/vendors
router.get('/', authenticateToken, (req, res) => {
    try {
        const vendors = db.prepare('SELECT * FROM vendors ORDER BY created_at DESC').all();
        res.json(vendors);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/vendors/:id
router.get('/:id', authenticateToken, (req, res) => {
    try {
        const vendor = db.prepare('SELECT * FROM vendors WHERE id = ?').get(req.params.id);
        if (!vendor) return res.status(404).json({ error: 'Vendor not found' });
        const trainings = db.prepare(`
      SELECT t.*, p.name as project_name FROM trainings t
      LEFT JOIN projects p ON p.id = t.project_id
      WHERE t.vendor_id = ?
    `).all(req.params.id);
        res.json({ ...vendor, trainings });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/vendors
router.post('/', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        const { name, specialization, contact_email, phone } = req.body;
        if (!name) return res.status(400).json({ error: 'Vendor name is required' });
        const result = db.prepare('INSERT INTO vendors (name, specialization, contact_email, phone) VALUES (?, ?, ?, ?)').run(name, specialization || null, contact_email || null, phone || null);
        const vendor = db.prepare('SELECT * FROM vendors WHERE id = ?').get(result.lastInsertRowid);
        res.status(201).json(vendor);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/vendors/:id
router.put('/:id', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        const { name, specialization, contact_email, phone, status } = req.body;
        db.prepare(`UPDATE vendors SET name = COALESCE(?, name), specialization = COALESCE(?, specialization),
      contact_email = COALESCE(?, contact_email), phone = COALESCE(?, phone), status = COALESCE(?, status) WHERE id = ?`)
            .run(name, specialization, contact_email, phone, status, req.params.id);
        const vendor = db.prepare('SELECT * FROM vendors WHERE id = ?').get(req.params.id);
        if (!vendor) return res.status(404).json({ error: 'Vendor not found' });
        res.json(vendor);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/vendors/:id
router.delete('/:id', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        db.prepare('DELETE FROM vendors WHERE id = ?').run(req.params.id);
        res.json({ message: 'Vendor deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
