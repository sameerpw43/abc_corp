const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// GET /api/workflows/:projectId
router.get('/:projectId', authenticateToken, (req, res) => {
    try {
        const workflow = db.prepare('SELECT * FROM workflows WHERE project_id = ?').get(req.params.projectId);
        if (!workflow) {
            return res.json({ project_id: parseInt(req.params.projectId), definition: null });
        }
        res.json({ ...workflow, definition: JSON.parse(workflow.definition) });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/workflows/:projectId - Save/update workflow
router.put('/:projectId', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        const { name, definition } = req.body;
        if (!definition) return res.status(400).json({ error: 'Workflow definition is required' });

        // Validate on-site projects have at least 2 training nodes
        const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.projectId);
        if (!project) return res.status(404).json({ error: 'Project not found' });

        if (project.type === 'on-site') {
            const nodes = definition.nodes || [];
            const trainingNodes = nodes.filter(n => n.type === 'trainingNode');
            if (trainingNodes.length < 2) {
                return res.status(400).json({
                    error: 'On-site projects require a minimum of 2 training nodes in the workflow'
                });
            }
        }

        const definitionStr = JSON.stringify(definition);
        const existing = db.prepare('SELECT id FROM workflows WHERE project_id = ?').get(req.params.projectId);

        if (existing) {
            db.prepare('UPDATE workflows SET name = COALESCE(?, name), definition = ?, updated_at = CURRENT_TIMESTAMP WHERE project_id = ?')
                .run(name, definitionStr, req.params.projectId);
        } else {
            db.prepare('INSERT INTO workflows (project_id, name, definition) VALUES (?, ?, ?)')
                .run(req.params.projectId, name || 'Default Workflow', definitionStr);
        }

        const workflow = db.prepare('SELECT * FROM workflows WHERE project_id = ?').get(req.params.projectId);
        res.json({ ...workflow, definition: JSON.parse(workflow.definition) });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/workflows/:projectId
router.delete('/:projectId', authenticateToken, requireRole('account_manager'), (req, res) => {
    try {
        db.prepare('DELETE FROM workflows WHERE project_id = ?').run(req.params.projectId);
        res.json({ message: 'Workflow deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
