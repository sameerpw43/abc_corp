import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProjectDetail() {
    const { id } = useParams();
    const { api, isManager } = useAuth();
    const [project, setProject] = useState(null);
    const [tab, setTab] = useState('overview');
    const [allTrainees, setAllTrainees] = useState([]);
    const [vendors, setVendors] = useState([]);
    const [showTraineeModal, setShowTraineeModal] = useState(false);
    const [showTrainingModal, setShowTrainingModal] = useState(false);
    const [showInterviewModal, setShowInterviewModal] = useState(false);
    const [trainingForm, setTrainingForm] = useState({ type: 'computer', vendor_id: '', paid_by: 'abc' });
    const [interviewForm, setInterviewForm] = useState({ trainee_id: '', scheduled_date: '' });
    const [selectedTrainee, setSelectedTrainee] = useState('');

    useEffect(() => { load(); }, [id]);

    const load = async () => {
        try {
            const p = await api(`/projects/${id}`);
            setProject(p);
            if (isManager) {
                const [t, v] = await Promise.all([api('/trainees'), api('/vendors')]);
                setAllTrainees(t);
                setVendors(v);
            }
        } catch (err) { console.error(err); }
    };

    const assignTrainee = async () => {
        try {
            await api(`/projects/${id}/trainees`, { method: 'POST', body: JSON.stringify({ trainee_id: selectedTrainee }) });
            setShowTraineeModal(false);
            setSelectedTrainee('');
            load();
        } catch (err) { alert(err.message); }
    };

    const addTraining = async (e) => {
        e.preventDefault();
        try {
            await api('/trainings', { method: 'POST', body: JSON.stringify({ ...trainingForm, project_id: id }) });
            setShowTrainingModal(false);
            setTrainingForm({ type: 'computer', vendor_id: '', paid_by: 'abc' });
            load();
        } catch (err) { alert(err.message); }
    };

    const scheduleInterview = async (e) => {
        e.preventDefault();
        try {
            await api('/interviews', { method: 'POST', body: JSON.stringify({ ...interviewForm, project_id: id }) });
            setShowInterviewModal(false);
            setInterviewForm({ trainee_id: '', scheduled_date: '' });
            load();
        } catch (err) { alert(err.message); }
    };

    const createOffer = async (traineeId, interviewId) => {
        try {
            await api('/offers', { method: 'POST', body: JSON.stringify({ trainee_id: traineeId, project_id: id, interview_id: interviewId }) });
            load();
        } catch (err) { alert(err.message); }
    };

    if (!project) return <div className="empty-state"><p>Loading...</p></div>;

    const pipeline = ['sourced', 'training', 'certified', 'interviewed', 'shortlisted', 'offered', 'hired'];

    return (
        <div>
            <div className="page-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                    <Link to="/projects" className="btn btn-secondary btn-sm">← Back</Link>
                    <div style={{ flex: 1 }}>
                        <h1>{project.name}</h1>
                        <p>
                            {project.client_name} ·
                            <span className={`badge ${project.type === 'on-site' ? 'badge-info' : 'badge-purple'}`} style={{ marginLeft: '8px' }}>{project.type}</span>
                            <span className={`badge ${project.status === 'active' ? 'badge-success' : 'badge-cyan'}`} style={{ marginLeft: '8px' }}>{project.status}</span>
                        </p>
                    </div>
                    <Link to={`/projects/${id}/workflow`} className="btn btn-primary">⚡ Workflow Builder</Link>
                </div>
            </div>

            <div className="stats-grid" style={{ marginBottom: '24px' }}>
                <div className="stat-card">
                    <div className="stat-icon green">👥</div>
                    <div className="stat-details"><h3>{project.trainees?.length || 0}</h3><p>Trainees</p></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon purple">📚</div>
                    <div className="stat-details"><h3>{project.trainings?.length || 0}</h3><p>Trainings</p></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon cyan">🎯</div>
                    <div className="stat-details"><h3>{project.interviews?.length || 0}</h3><p>Interviews</p></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon pink">📋</div>
                    <div className="stat-details"><h3>{project.offers?.length || 0}</h3><p>Offers</p></div>
                </div>
            </div>

            <div className="tabs">
                {['overview', 'trainees', 'trainings', 'interviews', 'offers'].map(t => (
                    <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                        {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                ))}
            </div>

            {tab === 'overview' && (
                <div className="card">
                    <h3 style={{ marginBottom: '16px', fontSize: '1rem' }}>Project Information</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div><span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Client</span><p style={{ fontWeight: 600 }}>{project.client_name}</p></div>
                        <div><span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Type</span><p style={{ fontWeight: 600 }}>{project.type}</p></div>
                        <div><span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Account Manager</span><p style={{ fontWeight: 600 }}>{project.manager_name || 'N/A'}</p></div>
                        <div><span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Status</span><p style={{ fontWeight: 600 }}>{project.status}</p></div>
                    </div>
                    {project.workflow && (
                        <div style={{ marginTop: '20px', padding: '12px', background: 'rgba(99,102,241,0.08)', borderRadius: '8px' }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--accent-secondary)' }}>✅ Workflow defined: {project.workflow.name}</span>
                        </div>
                    )}
                </div>
            )}

            {tab === 'trainees' && (
                <div>
                    {isManager && <button className="btn btn-primary btn-sm" style={{ marginBottom: '16px' }} onClick={() => setShowTraineeModal(true)}>+ Assign Trainee</button>}
                    {project.trainees?.length > 0 ? (
                        <div className="table-container">
                            <table>
                                <thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Pipeline</th></tr></thead>
                                <tbody>
                                    {project.trainees.map(t => (
                                        <tr key={t.id}>
                                            <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{t.trainee_name}</td>
                                            <td>{t.trainee_email || '—'}</td>
                                            <td><span className={`badge badge-${t.status === 'hired' ? 'success' : t.status === 'rejected' ? 'danger' : 'info'}`}>{t.status}</span></td>
                                            <td>
                                                <div className="pipeline">
                                                    {pipeline.map(step => (
                                                        <span key={step} className={`pipeline-step ${step === t.status ? 'active' : pipeline.indexOf(step) < pipeline.indexOf(t.status) ? 'completed' : ''}`}>{step}</span>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : <div className="empty-state card"><h3>No trainees assigned</h3></div>}
                </div>
            )}

            {tab === 'trainings' && (
                <div>
                    {isManager && <button className="btn btn-primary btn-sm" style={{ marginBottom: '16px' }} onClick={() => setShowTrainingModal(true)}>+ Add Training</button>}
                    {project.trainings?.length > 0 ? (
                        <div className="card-grid">
                            {project.trainings.map(tr => (
                                <div className="card" key={tr.id}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                        <span className={`badge ${tr.type === 'computer' ? 'badge-info' : tr.type === 'business' ? 'badge-purple' : 'badge-cyan'}`}>
                                            {tr.type === 'computer' ? '💻' : tr.type === 'business' ? '📊' : '🧠'} {tr.type} Skills
                                        </span>
                                        <span className={`badge ${tr.status === 'completed' ? 'badge-success' : tr.status === 'in_progress' ? 'badge-warning' : 'badge-info'}`}>{tr.status}</span>
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                        <p>Vendor: <strong style={{ color: 'var(--text-secondary)' }}>{tr.vendor_name || 'TBD'}</strong></p>
                                        <p>Paid by: <strong style={{ color: 'var(--text-secondary)' }}>{tr.paid_by}</strong></p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : <div className="empty-state card"><h3>No trainings configured</h3></div>}
                </div>
            )}

            {tab === 'interviews' && (
                <div>
                    {isManager && <button className="btn btn-primary btn-sm" style={{ marginBottom: '16px' }} onClick={() => setShowInterviewModal(true)}>+ Schedule Interview</button>}
                    {project.interviews?.length > 0 ? (
                        <div className="table-container">
                            <table>
                                <thead><tr><th>Trainee</th><th>Date</th><th>Result</th><th>Actions</th></tr></thead>
                                <tbody>
                                    {project.interviews.map(i => (
                                        <tr key={i.id}>
                                            <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{i.trainee_name}</td>
                                            <td>{i.scheduled_date || '—'}</td>
                                            <td><span className={`badge ${i.result === 'shortlisted' ? 'badge-success' : i.result === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>{i.result}</span></td>
                                            <td style={{ display: 'flex', gap: '6px' }}>
                                                {i.result === 'pending' && <>
                                                    <button className="btn btn-success btn-sm" onClick={() => api(`/interviews/${i.id}`, { method: 'PUT', body: JSON.stringify({ result: 'shortlisted' }) }).then(load)}>Shortlist</button>
                                                    <button className="btn btn-danger btn-sm" onClick={() => api(`/interviews/${i.id}`, { method: 'PUT', body: JSON.stringify({ result: 'rejected' }) }).then(load)}>Reject</button>
                                                </>}
                                                {i.result === 'shortlisted' && !project.offers?.find(o => o.trainee_id === i.trainee_id) && (
                                                    <button className="btn btn-primary btn-sm" onClick={() => createOffer(i.trainee_id, i.id)}>📋 Send Offer</button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : <div className="empty-state card"><h3>No interviews scheduled</h3></div>}
                </div>
            )}

            {tab === 'offers' && (
                <div>
                    {project.offers?.length > 0 ? (
                        <div className="table-container">
                            <table>
                                <thead><tr><th>Trainee</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
                                <tbody>
                                    {project.offers.map(o => (
                                        <tr key={o.id}>
                                            <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{o.trainee_name}</td>
                                            <td>{o.offer_date || '—'}</td>
                                            <td><span className={`badge ${o.status === 'accepted' ? 'badge-success' : o.status === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>{o.status}</span></td>
                                            <td>
                                                {o.status === 'offered' && <>
                                                    <button className="btn btn-success btn-sm" onClick={() => api(`/offers/${o.id}`, { method: 'PUT', body: JSON.stringify({ status: 'accepted' }) }).then(load)}>Accept & Hire</button>
                                                    <button className="btn btn-danger btn-sm" style={{ marginLeft: '6px' }} onClick={() => api(`/offers/${o.id}`, { method: 'PUT', body: JSON.stringify({ status: 'rejected' }) }).then(load)}>Reject</button>
                                                </>}
                                                {o.status === 'accepted' && <span style={{ color: 'var(--success)', fontWeight: 600 }}>✅ Hired</span>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : <div className="empty-state card"><h3>No offers yet</h3></div>}
                </div>
            )}

            {/* Assign Trainee Modal */}
            {showTraineeModal && (
                <div className="modal-overlay" onClick={() => setShowTraineeModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header"><h2>Assign Trainee</h2><button className="btn-icon" onClick={() => setShowTraineeModal(false)}>✕</button></div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Select Trainee</label>
                                <select value={selectedTrainee} onChange={e => setSelectedTrainee(e.target.value)}>
                                    <option value="">Choose a trainee...</option>
                                    {allTrainees.filter(t => !project.trainees?.find(pt => pt.trainee_id === t.id)).map(t => <option key={t.id} value={t.id}>{t.name} ({t.email})</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowTraineeModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={assignTrainee} disabled={!selectedTrainee}>Assign</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Training Modal */}
            {showTrainingModal && (
                <div className="modal-overlay" onClick={() => setShowTrainingModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header"><h2>Add Training</h2><button className="btn-icon" onClick={() => setShowTrainingModal(false)}>✕</button></div>
                        <form onSubmit={addTraining}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label>Training Type *</label>
                                    <select value={trainingForm.type} onChange={e => setTrainingForm({ ...trainingForm, type: e.target.value })}>
                                        <option value="computer">💻 Computer Skills</option>
                                        <option value="business">📊 Business Skills</option>
                                        <option value="logic">🧠 Logic Skills</option>
                                    </select>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Vendor</label>
                                        <select value={trainingForm.vendor_id} onChange={e => setTrainingForm({ ...trainingForm, vendor_id: e.target.value })}>
                                            <option value="">Select vendor</option>
                                            {vendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Paid By *</label>
                                        <select value={trainingForm.paid_by} onChange={e => setTrainingForm({ ...trainingForm, paid_by: e.target.value })}>
                                            <option value="abc">ABC Corp</option>
                                            <option value="client">Client</option>
                                            <option value="trainee">Trainee</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowTrainingModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Add Training</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Schedule Interview Modal */}
            {showInterviewModal && (
                <div className="modal-overlay" onClick={() => setShowInterviewModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header"><h2>Schedule Interview</h2><button className="btn-icon" onClick={() => setShowInterviewModal(false)}>✕</button></div>
                        <form onSubmit={scheduleInterview}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label>Trainee *</label>
                                    <select value={interviewForm.trainee_id} onChange={e => setInterviewForm({ ...interviewForm, trainee_id: e.target.value })} required>
                                        <option value="">Select trainee</option>
                                        {project.trainees?.map(pt => <option key={pt.trainee_id} value={pt.trainee_id}>{pt.trainee_name}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Date</label>
                                    <input type="date" value={interviewForm.scheduled_date} onChange={e => setInterviewForm({ ...interviewForm, scheduled_date: e.target.value })} />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowInterviewModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Schedule</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
