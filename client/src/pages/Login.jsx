import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
    const { login, register } = useAuth();
    const navigate = useNavigate();
    const [isRegister, setIsRegister] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'account_manager' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            if (isRegister) {
                await register(form.name, form.email, form.password, form.role);
            } else {
                await login(form.email, form.password);
            }
            navigate('/');
        } catch (err) {
            setError(err.message);
        }
        setLoading(false);
    };

    return (
        <div className="login-page">
            <div className="login-bg" />
            <div className="login-card">
                <div className="login-header">
                    <div className="logo-icon">A</div>
                    <h1>ABC Corp</h1>
                    <p>{isRegister ? 'Create your account' : 'Sign in to continue'}</p>
                </div>

                {error && <div className="login-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    {isRegister && (
                        <div className="form-group">
                            <label>Full Name</label>
                            <input type="text" placeholder="Enter your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                        </div>
                    )}
                    <div className="form-group">
                        <label>Email</label>
                        <input type="email" placeholder="Enter your email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input type="password" placeholder="Enter your password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
                    </div>
                    {isRegister && (
                        <div className="form-group">
                            <label>Role</label>
                            <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                                <option value="account_manager">Account Manager</option>
                                <option value="client">Client</option>
                            </select>
                        </div>
                    )}
                    <button className="btn btn-primary login-btn" type="submit" disabled={loading}>
                        {loading ? '⏳ Please wait...' : (isRegister ? '🚀 Create Account' : '🔐 Sign In')}
                    </button>
                </form>

                <div className="login-footer">
                    {isRegister ? 'Already have an account? ' : "Don't have an account? "}
                    <a href="#" onClick={e => { e.preventDefault(); setIsRegister(!isRegister); setError(''); }}>
                        {isRegister ? 'Sign in' : 'Register'}
                    </a>
                </div>

                {!isRegister && (
                    <div style={{ marginTop: '20px', padding: '12px', background: 'rgba(99,102,241,0.08)', borderRadius: '8px', fontSize: '0.75rem', color: '#a0a0c0' }}>
                        <strong style={{ color: '#818cf8' }}>Demo Accounts:</strong><br />
                        Manager: john@abccorp.com / password123<br />
                        Client: mike@techstart.com / password123
                    </div>
                )}
            </div>
        </div>
    );
}
