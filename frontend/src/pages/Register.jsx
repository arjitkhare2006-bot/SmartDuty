import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

export default function Register() {
  const [role, setRole] = useState('employee');
  const [form, setForm] = useState({ name: '', email: '', mobile: '', password: '', registrationKey: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await register(form, role);
      navigate(user.role === 'admin' ? '/admin' : '/employee', { replace: true });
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
        <div className="auth-pitch"><div className="auth-spark"><ShieldCheck size={16} /> BUILT FOR EVERY ROLE</div><h1>Work, in a<br /><em>better rhythm.</em></h1><p>Bring your team’s day into focus with simple, reliable scheduling for every shift.</p></div>
        <div className="auth-aside-footer">© {new Date().getFullYear()} SmartDuty · Made for better workdays</div>
      </div>
      <div className="auth-main"><div className="auth-mobile-brand"><div className="brand-mark">S</div> smartduty</div><div className="auth-card register-card">
        <div className="auth-icon"><ShieldCheck size={22} /></div><div className="eyebrow">GET STARTED</div><h2>Create your account</h2><p className="auth-subtitle">Set up your SmartDuty workspace access.</p>
        <div className="role-switch"><button type="button" className={role === 'employee' ? 'selected' : ''} onClick={() => setRole('employee')}>Employee</button><button type="button" className={role === 'admin' ? 'selected' : ''} onClick={() => setRole('admin')}>Administrator</button></div>
        {role === 'admin' && <div className="admin-key-note">Administrator registration requires a registration key from your system owner.</div>}
        <form className="form-stack" onSubmit={submit}>
          <label>Full name<input required minLength="2" maxLength="100" autoComplete="name" placeholder="Your full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Email address<input type="email" required autoComplete="email" placeholder="you@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          {role === 'employee' ? <label>Mobile number <span className="optional">Optional</span><input type="tel" maxLength="30" autoComplete="tel" placeholder="+1 (555) 000-0000" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></label> :
            <label>Administrator registration key<input type="password" required autoComplete="off" placeholder="Enter your registration key" value={form.registrationKey} onChange={(e) => setForm({ ...form, registrationKey: e.target.value })} /></label>}
          <label>Password<input type="password" required minLength="8" maxLength="128" autoComplete="new-password" placeholder="At least 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
          {error && <div className="form-error">{error}</div>}
          <button className="button button-primary button-full" disabled={busy}>{busy ? 'Creating account…' : 'Create account'} {!busy && <ArrowRight size={17} />}</button>
        </form>
        <div className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></div>
        <div className="secure-note"><ShieldCheck size={14} /> Your account is protected with secure authentication</div>
      </div></div>
    </div>
  );
}
