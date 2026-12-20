import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

export default function Login() {
  const [role, setRole] = useState('employee');
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await login(form.email, form.password, role);
      const destination = location.state?.from?.pathname;
      navigate(destination || (user.role === 'admin' ? '/admin' : '/employee'), { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-aside">
        <Link className="brand auth-brand" to="/login"><div className="brand-mark">S</div><span>smart<span className="brand-light">duty</span></span></Link>
        <div className="auth-pitch"><div className="auth-spark"><Sparkles size={16} /> THE TEAM SCHEDULE, SIMPLIFIED</div><h1>Make every shift<br /><em>count.</em></h1><p>One calm, clear space for your people, schedules, and the work that keeps everything moving.</p><div className="pitch-stat"><div className="pitch-avatars"><i>J</i><i>A</i><i>M</i><i>+</i></div><span>Thoughtful scheduling for<br /><strong>teams that make a difference.</strong></span></div></div>
        <div className="auth-aside-footer">© {new Date().getFullYear()} SmartDuty · Made for better workdays</div>
      </div>
      <div className="auth-main"><div className="auth-mobile-brand"><div className="brand-mark">S</div> smartduty</div><div className="auth-card">
        <div className="auth-icon"><ShieldCheck size={22} /></div><div className="eyebrow">WELCOME BACK</div><h2>Sign in to your account</h2><p className="auth-subtitle">Enter your details to access your workspace.</p>
        <div className="role-switch"><button type="button" className={role === 'employee' ? 'selected' : ''} onClick={() => setRole('employee')}>Employee</button><button type="button" className={role === 'admin' ? 'selected' : ''} onClick={() => setRole('admin')}>Administrator</button></div>
        <form className="form-stack" onSubmit={submit}>
          <label>Email address<input type="email" autoComplete="email" required placeholder="you@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>Password<input type="password" autoComplete="current-password" required minLength="8" placeholder="Enter your password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
          {error && <div className="form-error">{error}</div>}
          <button className="button button-primary button-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} {!busy && <ArrowRight size={17} />}</button>
        </form>
        <div className="auth-switch">New to SmartDuty? <Link to="/register">Create an account</Link></div>
        <div className="secure-note"><ShieldCheck size={14} /> Your account is protected with secure authentication</div>
      </div></div>
    </div>
  );
}
