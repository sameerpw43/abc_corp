import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
    const { user, logout, isManager } = useAuth();
    const location = useLocation();

    const navItems = [
        { to: '/', icon: '📊', label: 'Dashboard', roles: ['account_manager', 'client'] },
        { to: '/clients', icon: '🏢', label: 'Clients', roles: ['account_manager', 'client'] },
        { to: '/projects', icon: '📁', label: 'Projects', roles: ['account_manager', 'client'] },
        { to: '/vendors', icon: '🤝', label: 'Vendors', roles: ['account_manager'] },
        { to: '/trainees', icon: '👥', label: 'Trainees', roles: ['account_manager', 'client'] },
        { to: '/interviews', icon: '🎯', label: 'Interviews', roles: ['account_manager', 'client'] },
        { to: '/offers', icon: '📋', label: 'Offers', roles: ['account_manager', 'client'] },
    ];

    const filteredNav = navItems.filter(item => item.roles.includes(user?.role));

    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="sidebar-logo">
                    <div className="logo-icon">A</div>
                    <div>
                        <div className="logo-text">ABC Corp</div>
                        <div className="logo-sub">Workforce Platform</div>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-section">Main Menu</div>
                    {filteredNav.slice(0, 3).map(item => (
                        <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                            <span className="icon">{item.icon}</span>
                            {item.label}
                        </NavLink>
                    ))}

                    <div className="nav-section">Management</div>
                    {filteredNav.slice(3).map(item => (
                        <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                            <span className="icon">{item.icon}</span>
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-user">
                    <div className="user-avatar">{user?.name?.charAt(0) || 'U'}</div>
                    <div className="user-info">
                        <div className="user-name">{user?.name}</div>
                        <div className="user-role">{user?.role?.replace('_', ' ')}</div>
                    </div>
                    <button className="btn-logout" onClick={logout} title="Logout">🚪</button>
                </div>
            </aside>

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}
