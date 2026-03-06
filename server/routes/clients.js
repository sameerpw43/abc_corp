const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// GET /api/clients - List all clients
router.get('/', authenticateToken, (req, res) => {
    try {
        let clients;
        if (req.user.role === 'account_manager') {
            clients = db.prepare('SELECT * FROM clients ORDER BY created_at DESC').all();
        } else {
            // Client role: only see their own client
            clients = db.prepare(`
        SELECT c.* FROM clients c
        JOIN client_contacts cc ON cc.client_id = c.id
        WHERE cc.user_id = ?
        ORDER BY c.created_at DESC
      `).all(req.user.id);
        }
        res.json(clients);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/clients/:id
router.get('/:id', authenticateToken, (req, res) => {
    try {
        const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id);
        if (!client) return res.status(404).json({ error: 'Client not found' });

        const contacts = db.prepare('SELECT * FROM client_contacts WHERE client_id = ?').all(req.params.id);
        const projects = db.prepare('SELECT * FROM projects WHERE client_id = ?').all(req.params.id);

        res.json({ ...client, contacts, projects });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/clients - Create client (Account Manager only)
router.post('/', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        const { name, industry, status } = req.body;
        if (!name) return res.status(400).json({ error: 'Client name is required' });

        const result = db.prepare('INSERT INTO clients (name, industry, status) VALUES (?, ?, ?)').run(name, industry || null, status || 'active');
        const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(result.lastInsertRowid);
        res.status(201).json(client);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/clients/:id
router.put('/:id', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        const { name, industry, status } = req.body;
        db.prepare('UPDATE clients SET name = COALESCE(?, name), industry = COALESCE(?, industry), status = COALESCE(?, status) WHERE id = ?').run(name, industry, status, req.params.id);
        const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id);
        if (!client) return res.status(404).json({ error: 'Client not found' });
        res.json(client);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/clients/:id
router.delete('/:id', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        const result = db.prepare('DELETE FROM clients WHERE id = ?').run(req.params.id);
        if (result.changes === 0) return res.status(404).json({ error: 'Client not found' });
        res.json({ message: 'Client deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/clients/:id/contacts - Add contact
router.post('/:id/contacts', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        const { name, designation, email, phone, user_id } = req.body;
        if (!name) return res.status(400).json({ error: 'Contact name is required' });

        const result = db.prepare('INSERT INTO client_contacts (client_id, user_id, name, designation, email, phone) VALUES (?, ?, ?, ?, ?, ?)').run(req.params.id, user_id || null, name, designation || null, email || null, phone || null);
        const contact = db.prepare('SELECT * FROM client_contacts WHERE id = ?').get(result.lastInsertRowid);
        res.status(201).json(contact);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/clients/:clientId/contacts/:contactId
router.delete('/:clientId/contacts/:contactId', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        db.prepare('DELETE FROM client_contacts WHERE id = ? AND client_id = ?').run(req.params.contactId, req.params.clientId);
        res.json({ message: 'Contact removed' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
