import { ArrowRight, Eye, EyeOff, KeyRound, Mail, Phone, ShieldCheck, UserRound } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import AuthShell from '../components/AuthShell';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

export default function Register() {
  const [role, setRole] = useState('employee');
  const [form, setForm] = useState({ name: '', email: '', mobile: '', password: '', registrationKey: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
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

  function updateRole(nextRole) {
    setRole(nextRole);
    setError('');
  }

  return (
    <AuthShell variant="register">
      <div className="auth-form-heading">
        <div className="auth-form-icon"><UserRound size={18} /></div>
        <div className="auth-eyebrow">GET STARTED</div>
        <h2>Create your <span>account.</span></h2>
        <p>Set up your SmartDuty workspace access.</p>
      </div>

      <div className="auth-role-switch" role="group" aria-label="Account type">
        <button type="button" className={role === 'employee' ? 'selected' : ''} aria-pressed={role === 'employee'} onClick={() => updateRole('employee')}>Employee</button>
        <button type="button" className={role === 'admin' ? 'selected' : ''} aria-pressed={role === 'admin'} onClick={() => updateRole('admin')}>Administrator</button>
      </div>

      {role === 'admin' && <div className="auth-admin-note"><ShieldCheck size={15} /><span>Administrator access requires a registration key from your system owner.</span></div>}

      <form className="auth-form auth-form-register" onSubmit={submit}>
        <div className="auth-field">
          <UserRound size={17} aria-hidden="true" />
          <input id="register-name" type="text" required minLength="2" maxLength="100" autoComplete="name" placeholder=" " value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          <label htmlFor="register-name">Full name</label>
        </div>

        <div className="auth-field">
          <Mail size={17} aria-hidden="true" />
          <input id="register-email" type="email" required autoComplete="email" placeholder=" " value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          <label htmlFor="register-email">Email address</label>
        </div>

        {role === 'employee' ? (
          <div className="auth-field">
            <Phone size={17} aria-hidden="true" />
            <input id="register-mobile" type="tel" maxLength="30" autoComplete="tel" placeholder=" " value={form.mobile} onChange={(event) => setForm({ ...form, mobile: event.target.value })} />
            <label htmlFor="register-mobile">Mobile number <span>(optional)</span></label>
          </div>
        ) : (
          <div className="auth-field">
            <KeyRound size={17} aria-hidden="true" />
            <input id="register-key" type="password" required autoComplete="off" placeholder=" " value={form.registrationKey} onChange={(event) => setForm({ ...form, registrationKey: event.target.value })} />
            <label htmlFor="register-key">Administrator registration key</label>
          </div>
        )}

        <div className="auth-field">
          <KeyRound size={17} aria-hidden="true" />
          <input id="register-password" type={showPassword ? 'text' : 'password'} required minLength="8" maxLength="128" autoComplete="new-password" placeholder=" " value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          <label htmlFor="register-password">Create password</label>
          <button className="auth-password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <div className="auth-password-hint">Use at least 8 characters for a stronger password.</div>
        {error && <motion.div className="auth-feedback auth-feedback-error" role="alert" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}>{error}</motion.div>}
        <motion.button className="auth-submit" type="submit" disabled={busy} whileTap={busy ? undefined : { scale: 0.985 }}>
          <span>{busy ? 'Creating your account…' : 'Create your account'}</span><ArrowRight size={17} />
        </motion.button>
      </form>

      <div className="auth-switch">Already have an account? <Link to="/login">Sign in <ArrowRight size={13} /></Link></div>
    </AuthShell>
  );
}
