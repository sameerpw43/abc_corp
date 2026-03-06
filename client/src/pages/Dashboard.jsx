import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function Dashboard() {
    const { user, api, isManager } = useAuth();
    const [stats, setStats] = useState({});
    const [recentProjects, setRecentProjects] = useState([]);

    useEffect(() => {
        loadDashboard();
    }, []);

    const loadDashboard = async () => {
        try {
            const [clients, projects, trainees, vendors, interviews, offers] = await Promise.all([
                api('/clients'),
                api('/projects'),
                api('/trainees'),
                isManager ? api('/vendors') : Promise.resolve([]),
                api('/interviews'),
                api('/offers'),
            ]);
            setStats({
                clients: clients.length,
                projects: projects.length,
                activeProjects: projects.filter(p => p.status === 'active').length,
                trainees: trainees.length,
                vendors: vendors.length,
                interviews: interviews.length,
                offers: offers.length,
                hired: trainees.filter(t => t.status === 'hired').length,
            });
            setRecentProjects(projects.slice(0, 5));
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div>
            <div className="page-header">
                <h1>Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
                <p>{isManager ? 'Account Manager Dashboard — Manage clients, projects, and workforce' : 'Client Dashboard — Track your projects and candidates'}</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon purple">🏢</div>
                    <div className="stat-details">
                        <h3>{stats.clients || 0}</h3>
                        <p>Total Clients</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon blue">📁</div>
                    <div className="stat-details">
                        <h3>{stats.activeProjects || 0}</h3>
                        <p>Active Projects</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon green">👥</div>
                    <div className="stat-details">
                        <h3>{stats.trainees || 0}</h3>
                        <p>Total Trainees</p>
                    </div>
                </div>
                {isManager && (
                    <div className="stat-card">
                        <div className="stat-icon orange">🤝</div>
                        <div className="stat-details">
                            <h3>{stats.vendors || 0}</h3>
                            <p>Vendors</p>
                        </div>
                    </div>
                )}
                <div className="stat-card">
                    <div className="stat-icon cyan">🎯</div>
                    <div className="stat-details">
                        <h3>{stats.interviews || 0}</h3>
                        <p>Interviews</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon pink">✅</div>
                    <div className="stat-details">
                        <h3>{stats.hired || 0}</h3>
                        <p>Hired</p>
                    </div>
                </div>
            </div>

            <div className="card" style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Recent Projects</h2>
                    <Link to="/projects" className="btn btn-secondary btn-sm">View All →</Link>
                </div>
                {recentProjects.length > 0 ? (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Project</th>
                                    <th>Client</th>
                                    <th>Type</th>
                                    <th>Status</th>
                                    <th>Manager</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentProjects.map(p => (
                                    <tr key={p.id}>
                                        <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.name}</td>
                                        <td>{p.client_name}</td>
                                        <td><span className={`badge ${p.type === 'on-site' ? 'badge-info' : 'badge-purple'}`}>{p.type}</span></td>
                                        <td><span className={`badge ${p.status === 'active' ? 'badge-success' : p.status === 'completed' ? 'badge-cyan' : 'badge-warning'}`}>{p.status}</span></td>
                                        <td>{p.manager_name || '—'}</td>
                                        <td>
                                            <Link to={`/projects/${p.id}`} className="btn btn-sm btn-secondary">View</Link>
                                            {' '}
                                            <Link to={`/projects/${p.id}/workflow`} className="btn btn-sm btn-primary">⚡ Workflow</Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="icon">📁</div>
                        <h3>No projects yet</h3>
                        <p>Create your first project to get started</p>
                    </div>
                )}
            </div>
        </div>
    );
}
