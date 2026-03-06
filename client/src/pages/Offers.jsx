import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Offers() {
    const { api } = useAuth();
    const [offers, setOffers] = useState([]);

    useEffect(() => { loadOffers(); }, []);

    const loadOffers = async () => {
        try { setOffers(await api('/offers')); } catch (err) { console.error(err); }
    };

    const updateStatus = async (id, status) => {
        try {
            await api(`/offers/${id}`, { method: 'PUT', body: JSON.stringify({ status }) });
            loadOffers();
        } catch (err) { alert(err.message); }
    };

    return (
        <div>
            <div className="page-header">
                <h1>Offers</h1>
                <p>Manage offer letters and hiring decisions</p>
            </div>

            <div className="stats-grid" style={{ marginBottom: '24px' }}>
                <div className="stat-card">
                    <div className="stat-icon orange">📨</div>
                    <div className="stat-details"><h3>{offers.filter(o => o.status === 'offered').length}</h3><p>Pending Offers</p></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon green">🎉</div>
                    <div className="stat-details"><h3>{offers.filter(o => o.status === 'accepted').length}</h3><p>Accepted (Hired)</p></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon pink">🚫</div>
                    <div className="stat-details"><h3>{offers.filter(o => o.status === 'rejected').length}</h3><p>Rejected</p></div>
                </div>
            </div>

            {offers.length > 0 ? (
                <div className="table-container">
                    <table>
                        <thead><tr><th>Trainee</th><th>Project</th><th>Offer Date</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>
                            {offers.map(o => (
                                <tr key={o.id}>
                                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{o.trainee_name}</td>
                                    <td>{o.project_name}</td>
                                    <td>{o.offer_date || '—'}</td>
                                    <td>
                                        <span className={`badge ${o.status === 'accepted' ? 'badge-success' : o.status === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>
                                            {o.status === 'accepted' ? '✅ Hired' : o.status}
                                        </span>
                                    </td>
                                    <td>
                                        {o.status === 'offered' && (
                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                <button className="btn btn-success btn-sm" onClick={() => updateStatus(o.id, 'accepted')}>🎉 Accept & Hire</button>
                                                <button className="btn btn-danger btn-sm" onClick={() => updateStatus(o.id, 'rejected')}>Reject</button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="empty-state card">
                    <div className="icon">📋</div>
                    <h3>No offers</h3>
                    <p>Send offers from interview results on project detail pages</p>
                </div>
            )}
        </div>
    );
}
