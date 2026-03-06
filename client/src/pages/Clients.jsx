import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function Clients() {
    const { api, isManager } = useAuth();
    const [clients, setClients] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ name: '', industry: '', status: 'active' });
    const [editId, setEditId] = useState(null);

    useEffect(() => { loadClients(); }, []);

    const loadClients = async () => {
        try { setClients(await api('/clients')); } catch (err) { console.error(err); }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            if (editId) {
                await api(`/clients/${editId}`, { method: 'PUT', body: JSON.stringify(form) });
            } else {
                await api('/clients', { method: 'POST', body: JSON.stringify(form) });
            }
            setShowModal(false);
            setForm({ name: '', industry: '', status: 'active' });
            setEditId(null);
            loadClients();
        } catch (err) { alert(err.message); }
    };

    const handleEdit = (c) => {
        setForm({ name: c.name, industry: c.industry || '', status: c.status });
        setEditId(c.id);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this client?')) return;
        try { await api(`/clients/${id}`, { method: 'DELETE' }); loadClients(); } catch (err) { alert(err.message); }
    };

    return (
        <div>
            <div className="page-header page-header-actions">
                <div>
                    <h1>Clients</h1>
                    <p>Manage client organizations</p>
                </div>
                {isManager && <button className="btn btn-primary" onClick={() => { setForm({ name: '', industry: '', status: 'active' }); setEditId(null); setShowModal(true); }}>+ Add Client</button>}
            </div>

            {clients.length > 0 ? (
                <div className="card-grid">
                    {clients.map(c => (
                        <div className="card" key={c.id}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>{c.name.charAt(0)}</div>
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: '1rem' }}>{c.name}</div>
                                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.industry || 'General'}</div>
                                    </div>
                                </div>
                                <span className={`badge ${c.status === 'active' ? 'badge-success' : 'badge-warning'}`}>{c.status}</span>
                            </div>
                            <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                                <Link to={`/clients/${c.id}`} className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>View Details</Link>
                                {isManager && <>
                                    <button className="btn-icon" onClick={() => handleEdit(c)}>✏️</button>
                                    <button className="btn-icon" onClick={() => handleDelete(c.id)} style={{ color: 'var(--danger)' }}>🗑️</button>
                                </>}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="empty-state card">
                    <div className="icon">🏢</div>
                    <h3>No clients yet</h3>
                    <p>Add your first client to start managing projects</p>
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editId ? 'Edit Client' : 'Add Client'}</h2>
                            <button className="btn-icon" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleSave}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label>Client Name *</label>
                                    <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Enter client name" />
                                </div>
                                <div className="form-group">
                                    <label>Industry</label>
                                    <input type="text" value={form.industry} onChange={e => setForm({ ...form, industry: e.target.value })} placeholder="e.g. Technology, Finance" />
                                </div>
                                <div className="form-group">
                                    <label>Status</label>
                                    <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </div>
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
