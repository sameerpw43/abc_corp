import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Interviews() {
    const { api } = useAuth();
    const [interviews, setInterviews] = useState([]);

    useEffect(() => { loadInterviews(); }, []);

    const loadInterviews = async () => {
        try { setInterviews(await api('/interviews')); } catch (err) { console.error(err); }
    };

    const updateResult = async (id, result) => {
        try {
            await api(`/interviews/${id}`, { method: 'PUT', body: JSON.stringify({ result }) });
            loadInterviews();
        } catch (err) { alert(err.message); }
    };

    return (
        <div>
            <div className="page-header">
                <h1>Interviews</h1>
                <p>Manage all candidate interviews across projects</p>
            </div>

            <div className="stats-grid" style={{ marginBottom: '24px' }}>
                <div className="stat-card">
                    <div className="stat-icon orange">⏳</div>
                    <div className="stat-details"><h3>{interviews.filter(i => i.result === 'pending').length}</h3><p>Pending</p></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon green">✅</div>
                    <div className="stat-details"><h3>{interviews.filter(i => i.result === 'shortlisted').length}</h3><p>Shortlisted</p></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon pink">❌</div>
                    <div className="stat-details"><h3>{interviews.filter(i => i.result === 'rejected').length}</h3><p>Rejected</p></div>
                </div>
            </div>

            {interviews.length > 0 ? (
                <div className="table-container">
                    <table>
                        <thead><tr><th>Trainee</th><th>Project</th><th>Date</th><th>Result</th><th>Actions</th></tr></thead>
                        <tbody>
                            {interviews.map(i => (
                                <tr key={i.id}>
                                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{i.trainee_name}</td>
                                    <td>{i.project_name}</td>
                                    <td>{i.scheduled_date || '—'}</td>
                                    <td>
                                        <span className={`badge ${i.result === 'shortlisted' ? 'badge-success' : i.result === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>
                                            {i.result}
                                        </span>
                                    </td>
                                    <td>
                                        {i.result === 'pending' && (
                                            <div style={{ display: 'flex', gap: '6px' }}>
                                                <button className="btn btn-success btn-sm" onClick={() => updateResult(i.id, 'shortlisted')}>✅ Shortlist</button>
                                                <button className="btn btn-danger btn-sm" onClick={() => updateResult(i.id, 'rejected')}>❌ Reject</button>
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
                    <div className="icon">🎯</div>
                    <h3>No interviews</h3>
                    <p>Schedule interviews from a project detail page</p>
                </div>
            )}
        </div>
    );
}
