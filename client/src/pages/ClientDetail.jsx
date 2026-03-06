import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ClientDetail() {
    const { id } = useParams();
    const { api, isManager } = useAuth();
    const [client, setClient] = useState(null);
    const [tab, setTab] = useState('contacts');
    const [showContactModal, setShowContactModal] = useState(false);
    const [contactForm, setContactForm] = useState({ name: '', designation: '', email: '', phone: '' });

    useEffect(() => { loadClient(); }, [id]);

    const loadClient = async () => {
        try { setClient(await api(`/clients/${id}`)); } catch (err) { console.error(err); }
    };

    const addContact = async (e) => {
        e.preventDefault();
        try {
            await api(`/clients/${id}/contacts`, { method: 'POST', body: JSON.stringify(contactForm) });
            setShowContactModal(false);
            setContactForm({ name: '', designation: '', email: '', phone: '' });
            loadClient();
        } catch (err) { alert(err.message); }
    };

    const deleteContact = async (contactId) => {
        if (!confirm('Remove this contact?')) return;
        try { await api(`/clients/${id}/contacts/${contactId}`, { method: 'DELETE' }); loadClient(); } catch (err) { alert(err.message); }
    };

    if (!client) return <div className="empty-state"><p>Loading...</p></div>;

    return (
        <div>
            <div className="page-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <Link to="/clients" className="btn btn-secondary btn-sm">← Back</Link>
                    <div>
                        <h1>{client.name}</h1>
                        <p>{client.industry || 'General'} · <span className={`badge ${client.status === 'active' ? 'badge-success' : 'badge-warning'}`}>{client.status}</span></p>
                    </div>
                </div>
            </div>

            <div className="tabs">
                <button className={`tab ${tab === 'contacts' ? 'active' : ''}`} onClick={() => setTab('contacts')}>Contacts ({client.contacts?.length || 0})</button>
                <button className={`tab ${tab === 'projects' ? 'active' : ''}`} onClick={() => setTab('projects')}>Projects ({client.projects?.length || 0})</button>
            </div>

            {tab === 'contacts' && (
                <div>
                    {isManager && <button className="btn btn-primary btn-sm" style={{ marginBottom: '16px' }} onClick={() => setShowContactModal(true)}>+ Add Contact</button>}
                    {client.contacts?.length > 0 ? (
                        <div className="table-container">
                            <table>
                                <thead><tr><th>Name</th><th>Designation</th><th>Email</th><th>Phone</th>{isManager && <th>Actions</th>}</tr></thead>
                                <tbody>
                                    {client.contacts.map(c => (
                                        <tr key={c.id}>
                                            <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{c.name}</td>
                                            <td>{c.designation || '—'}</td>
                                            <td>{c.email || '—'}</td>
                                            <td>{c.phone || '—'}</td>
                                            {isManager && <td><button className="btn-icon" onClick={() => deleteContact(c.id)} style={{ color: 'var(--danger)' }}>🗑️</button></td>}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : <div className="empty-state card"><h3>No contacts</h3></div>}
                </div>
            )}

            {tab === 'projects' && (
                <div>
                    {client.projects?.length > 0 ? (
                        <div className="table-container">
                            <table>
                                <thead><tr><th>Project</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead>
                                <tbody>
                                    {client.projects.map(p => (
                                        <tr key={p.id}>
                                            <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.name}</td>
                                            <td><span className={`badge ${p.type === 'on-site' ? 'badge-info' : 'badge-purple'}`}>{p.type}</span></td>
                                            <td><span className={`badge ${p.status === 'active' ? 'badge-success' : 'badge-cyan'}`}>{p.status}</span></td>
                                            <td>
                                                <Link to={`/projects/${p.id}`} className="btn btn-secondary btn-sm">View</Link>
                                                {' '}<Link to={`/projects/${p.id}/workflow`} className="btn btn-primary btn-sm">⚡ Workflow</Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : <div className="empty-state card"><h3>No projects</h3></div>}
                </div>
            )}

            {showContactModal && (
                <div className="modal-overlay" onClick={() => setShowContactModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header"><h2>Add Contact</h2><button className="btn-icon" onClick={() => setShowContactModal(false)}>✕</button></div>
                        <form onSubmit={addContact}>
                            <div className="modal-body">
                                <div className="form-group"><label>Name *</label><input value={contactForm.name} onChange={e => setContactForm({ ...contactForm, name: e.target.value })} required /></div>
                                <div className="form-group"><label>Designation</label><input value={contactForm.designation} onChange={e => setContactForm({ ...contactForm, designation: e.target.value })} /></div>
                                <div className="form-row">
                                    <div className="form-group"><label>Email</label><input type="email" value={contactForm.email} onChange={e => setContactForm({ ...contactForm, email: e.target.value })} /></div>
                                    <div className="form-group"><label>Phone</label><input value={contactForm.phone} onChange={e => setContactForm({ ...contactForm, phone: e.target.value })} /></div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowContactModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Add Contact</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
