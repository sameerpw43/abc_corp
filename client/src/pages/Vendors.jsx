import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Vendors() {
    const { api } = useAuth();
    const [vendors, setVendors] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ name: '', specialization: '', contact_email: '', phone: '' });
    const [editId, setEditId] = useState(null);

    useEffect(() => { loadVendors(); }, []);

    const loadVendors = async () => {
        try { setVendors(await api('/vendors')); } catch (err) { console.error(err); }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            if (editId) {
                await api(`/vendors/${editId}`, { method: 'PUT', body: JSON.stringify(form) });
            } else {
                await api('/vendors', { method: 'POST', body: JSON.stringify(form) });
            }
            setShowModal(false);
            setForm({ name: '', specialization: '', contact_email: '', phone: '' });
            setEditId(null);
            loadVendors();
        } catch (err) { alert(err.message); }
    };

    const handleEdit = (v) => {
        setForm({ name: v.name, specialization: v.specialization || '', contact_email: v.contact_email || '', phone: v.phone || '' });
        setEditId(v.id);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this vendor?')) return;
        try { await api(`/vendors/${id}`, { method: 'DELETE' }); loadVendors(); } catch (err) { alert(err.message); }
    };

    return (
        <div>
            <div className="page-header page-header-actions">
                <div>
                    <h1>Vendors</h1>
                    <p>Manage training vendors and partners</p>
                </div>
                <button className="btn btn-primary" onClick={() => { setForm({ name: '', specialization: '', contact_email: '', phone: '' }); setEditId(null); setShowModal(true); }}>+ Add Vendor</button>
            </div>

            {vendors.length > 0 ? (
                <div className="card-grid">
                    {vendors.map(v => (
                        <div className="card" key={v.id}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(168,85,247,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>🤝</div>
                                <div>
                                    <div style={{ fontWeight: 700 }}>{v.name}</div>
                                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{v.specialization || 'General Training'}</div>
                                </div>
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                                {v.contact_email && <p>📧 {v.contact_email}</p>}
                                {v.phone && <p>📞 {v.phone}</p>}
                            </div>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(v)} style={{ flex: 1 }}>✏️ Edit</button>
                                <button className="btn-icon" onClick={() => handleDelete(v.id)} style={{ color: 'var(--danger)' }}>🗑️</button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="empty-state card">
                    <div className="icon">🤝</div>
                    <h3>No vendors yet</h3>
                    <p>Add vendors to assign them to training programs</p>
                </div>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editId ? 'Edit Vendor' : 'Add Vendor'}</h2>
                            <button className="btn-icon" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleSave}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label>Vendor Name *</label>
                                    <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Enter vendor name" />
                                </div>
                                <div className="form-group">
                                    <label>Specialization</label>
                                    <input value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })} placeholder="e.g. Computer Skills, Business Skills" />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Email</label>
                                        <input type="email" value={form.contact_email} onChange={e => setForm({ ...form, contact_email: e.target.value })} placeholder="vendor@email.com" />
                                    </div>
                                    <div className="form-group">
                                        <label>Phone</label>
                                        <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+1-555-0000" />
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">{editId ? 'Update' : 'Add Vendor'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
