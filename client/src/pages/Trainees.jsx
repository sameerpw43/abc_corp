import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Trainees() {
    const { api, isManager } = useAuth();
    const [trainees, setTrainees] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', phone: '' });
    const [editId, setEditId] = useState(null);
    const [filter, setFilter] = useState('all');

    useEffect(() => { loadTrainees(); }, []);

    const loadTrainees = async () => {
        try { setTrainees(await api('/trainees')); } catch (err) { console.error(err); }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            if (editId) {
                await api(`/trainees/${editId}`, { method: 'PUT', body: JSON.stringify(form) });
            } else {
                await api('/trainees', { method: 'POST', body: JSON.stringify(form) });
            }
            setShowModal(false);
            setForm({ name: '', email: '', phone: '' });
            setEditId(null);
            loadTrainees();
        } catch (err) { alert(err.message); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this trainee?')) return;
        try { await api(`/trainees/${id}`, { method: 'DELETE' }); loadTrainees(); } catch (err) { alert(err.message); }
    };

    const pipeline = ['sourced', 'training', 'certified', 'interviewed', 'offered', 'hired'];
    const filtered = filter === 'all' ? trainees : trainees.filter(t => t.status === filter);

    const statusColors = {
        sourced: 'badge-info', training: 'badge-warning', certified: 'badge-purple',
        interviewed: 'badge-cyan', offered: 'badge-pink', hired: 'badge-success', rejected: 'badge-danger'
    };

    return (
        <div>
            <div className="page-header page-header-actions">
                <div>
                    <h1>Trainees</h1>
                    <p>Source and manage candidates</p>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <select value={filter} onChange={e => setFilter(e.target.value)} style={{ width: '150px' }}>
                        <option value="all">All Status</option>
                        {pipeline.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                        <option value="rejected">Rejected</option>
                    </select>
                    {isManager && <button className="btn btn-primary" onClick={() => { setForm({ name: '', email: '', phone: '' }); setEditId(null); setShowModal(true); }}>+ Add Trainee</button>}
                </div>
            </div>

            <div className="stats-grid" style={{ marginBottom: '24px' }}>
                {pipeline.map(s => (
                    <div className="stat-card" key={s} onClick={() => setFilter(s)} style={{ cursor: 'pointer', border: filter === s ? '1px solid var(--accent-primary)' : undefined }}>
                        <div className="stat-details">
                            <h3>{trainees.filter(t => t.status === s).length}</h3>
                            <p>{s.charAt(0).toUpperCase() + s.slice(1)}</p>
                        </div>
                    </div>
                ))}
            </div>

            {filtered.length > 0 ? (
                <div className="table-container">
                    <table>
                        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Pipeline</th>{isManager && <th>Actions</th>}</tr></thead>
                        <tbody>
                            {filtered.map(t => (
                                <tr key={t.id}>
                                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{t.name}</td>
                                    <td>{t.email || '—'}</td>
                                    <td>{t.phone || '—'}</td>
                                    <td><span className={`badge ${statusColors[t.status] || 'badge-info'}`}>{t.status}</span></td>
                                    <td>
                                        <div className="pipeline">
                                            {pipeline.map(step => (
                                                <span key={step} className={`pipeline-step ${step === t.status ? 'active' : pipeline.indexOf(step) < pipeline.indexOf(t.status) ? 'completed' : ''}`}>
                                                    {step.charAt(0).toUpperCase() + step.slice(1)}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    {isManager && (
                                        <td style={{ display: 'flex', gap: '6px' }}>
                                            <button className="btn-icon" onClick={() => { setForm({ name: t.name, email: t.email || '', phone: t.phone || '' }); setEditId(t.id); setShowModal(true); }}>✏️</button>
                                            <button className="btn-icon" onClick={() => handleDelete(t.id)} style={{ color: 'var(--danger)' }}>🗑️</button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="empty-state card">
                    <div className="icon">👥</div>
                    <h3>No trainees found</h3>
                    <p>Source new candidates to begin the pipeline</p>
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editId ? 'Edit Trainee' : 'Add Trainee'}</h2>
                            <button className="btn-icon" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleSave}>
                            <div className="modal-body">
                                <div className="form-group"><label>Full Name *</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Enter trainee name" /></div>
                                <div className="form-row">
                                    <div className="form-group"><label>Email</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="trainee@email.com" /></div>
                                    <div className="form-group"><label>Phone</label><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+1-555-0000" /></div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">{editId ? 'Update' : 'Add Trainee'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
