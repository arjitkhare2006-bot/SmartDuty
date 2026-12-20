import { ArrowRight, Eye, EyeOff, KeyRound, Mail, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import AuthShell from '../components/AuthShell';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

export default function Login() {
  const [role, setRole] = useState('employee');
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const user = await login(form.email, form.password, role, remember);
      const destination = location.state?.from?.pathname;
      navigate(destination || (user.role === 'admin' ? '/admin' : '/employee'), { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell variant="login">
      <div className="auth-form-heading">
        <div className="auth-form-icon"><KeyRound size={18} /></div>
        <div className="auth-eyebrow">WELCOME BACK</div>
        <h2>Sign in to your <span>workspace.</span></h2>
        <p>Pick up right where your team left off.</p>
      </div>

      <div className="auth-role-switch" role="group" aria-label="Account type">
        <button type="button" className={role === 'employee' ? 'selected' : ''} aria-pressed={role === 'employee'} onClick={() => { setRole('employee'); setError(''); setNotice(''); }}>Employee</button>
        <button type="button" className={role === 'admin' ? 'selected' : ''} aria-pressed={role === 'admin'} onClick={() => { setRole('admin'); setError(''); setNotice(''); }}>Administrator</button>
      </div>

      <form className="auth-form" onSubmit={submit}>
        <div className="auth-field">
          <Mail size={17} aria-hidden="true" />
          <input id="login-email" type="email" autoComplete="email" required placeholder=" " value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          <label htmlFor="login-email">Email address</label>
        </div>

        <div className="auth-field">
          <KeyRound size={17} aria-hidden="true" />
          <input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required minLength="8" placeholder=" " value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          <label htmlFor="login-password">Password</label>
          <button className="auth-password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <div className="auth-form-options">
          <label className="auth-check"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} /><span className="auth-check-mark"><span /></span><span>Remember me</span></label>
          <button type="button" className="auth-text-button" onClick={() => { setError(''); setNotice('Password reset is not set up for this workspace yet. Please contact your administrator.'); }}>Forgot password?</button>
        </div>

        {error && <motion.div className="auth-feedback auth-feedback-error" role="alert" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}>{error}</motion.div>}
        {notice && <motion.div className="auth-feedback" role="status" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}>{notice}</motion.div>}

        <motion.button className="auth-submit" type="submit" disabled={busy} whileTap={busy ? undefined : { scale: 0.985 }}>
          <span>{busy ? 'Signing in securely…' : 'Sign in to SmartDuty'}</span><ArrowRight size={17} />
        </motion.button>
      </form>

      <div className="auth-divider"><span /> <span>OR CONTINUE WITH</span> <span /></div>
      <button className="auth-google" type="button" onClick={() => setNotice('Google sign-in is not configured for this workspace. Continue with your email and password.')}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z" /><path fill="#FBBC05" d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.15a11 11 0 0 0 0 9.9l3.69-2.84Z" /><path fill="#EA4335" d="M12 5.36c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.03 14.97 1 12 1a11 11 0 0 0-9.85 6.05l3.69 2.84C6.71 7.29 9.14 5.36 12 5.36Z" /></svg>
        Continue with Google
      </button>

      <div className="auth-switch">New to SmartDuty? <Link to="/register">Create your account <ArrowRight size={13} /></Link></div>
    </AuthShell>
  );
}
