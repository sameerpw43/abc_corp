import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function Projects() {
    const { api, isManager } = useAuth();
    const [projects, setProjects] = useState([]);
    const [clients, setClients] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ client_id: '', name: '', type: 'on-site' });
    const [editId, setEditId] = useState(null);
    const [filter, setFilter] = useState('all');

    useEffect(() => { loadProjects(); if (isManager) loadClients(); }, []);

    const loadProjects = async () => {
        try { setProjects(await api('/projects')); } catch (err) { console.error(err); }
    };

    const loadClients = async () => {
        try { setClients(await api('/clients')); } catch (err) { console.error(err); }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            if (editId) {
                await api(`/projects/${editId}`, { method: 'PUT', body: JSON.stringify(form) });
            } else {
                await api('/projects', { method: 'POST', body: JSON.stringify(form) });
            }
            setShowModal(false);
            setForm({ client_id: '', name: '', type: 'on-site' });
            setEditId(null);
            loadProjects();
        } catch (err) { alert(err.message); }
    };

    const handleEdit = (p) => {
        setForm({ client_id: p.client_id, name: p.name, type: p.type });
        setEditId(p.id);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this project?')) return;
        try { await api(`/projects/${id}`, { method: 'DELETE' }); loadProjects(); } catch (err) { alert(err.message); }
    };

    const filtered = filter === 'all' ? projects : projects.filter(p => p.status === filter);

    return (
        <div>
            <div className="page-header page-header-actions">
                <div>
                    <h1>Projects</h1>
                    <p>Manage client projects and workflows</p>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <select value={filter} onChange={e => setFilter(e.target.value)} style={{ width: '150px' }}>
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                    {isManager && <button className="btn btn-primary" onClick={() => { setForm({ client_id: '', name: '', type: 'on-site' }); setEditId(null); setShowModal(true); }}>+ New Project</button>}
                </div>
            </div>

            {filtered.length > 0 ? (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Project</th>
                                <th>Client</th>
                                <th>Type</th>
                                <th>Status</th>
                                <th>Account Manager</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(p => (
                                <tr key={p.id}>
                                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.name}</td>
                                    <td>{p.client_name}</td>
                                    <td><span className={`badge ${p.type === 'on-site' ? 'badge-info' : 'badge-purple'}`}>{p.type}</span></td>
                                    <td><span className={`badge ${p.status === 'active' ? 'badge-success' : p.status === 'completed' ? 'badge-cyan' : 'badge-warning'}`}>{p.status}</span></td>
                                    <td>{p.manager_name || '—'}</td>
                                    <td style={{ display: 'flex', gap: '6px' }}>
                                        <Link to={`/projects/${p.id}`} className="btn btn-secondary btn-sm">View</Link>
                                        <Link to={`/projects/${p.id}/workflow`} className="btn btn-primary btn-sm">⚡ Workflow</Link>
                                        {isManager && <>
                                            <button className="btn-icon" onClick={() => handleEdit(p)}>✏️</button>
                                            <button className="btn-icon" onClick={() => handleDelete(p.id)} style={{ color: 'var(--danger)' }}>🗑️</button>
                                        </>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="empty-state card">
                    <div className="icon">📁</div>
                    <h3>No projects found</h3>
                    <p>Create a new project to get started</p>
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editId ? 'Edit Project' : 'New Project'}</h2>
                            <button className="btn-icon" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleSave}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label>Project Name *</label>
                                    <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Enter project name" />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Client *</label>
                                        <select value={form.client_id} onChange={e => setForm({ ...form, client_id: e.target.value })} required>
                                            <option value="">Select client</option>
                                            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Project Type *</label>
                                        <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                                            <option value="on-site">On-site</option>
                                            <option value="off-site">Off-site</option>
                                        </select>
                                    </div>
                                </div>
                                {form.type === 'on-site' && (
                                    <div className="validation-msg" style={{ background: 'rgba(59,130,246,0.1)', color: 'var(--info)', border: '1px solid rgba(59,130,246,0.3)' }}>
                                        ⓘ On-site projects require a minimum of 2 trainings in the workflow
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">{editId ? 'Update' : 'Create'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
