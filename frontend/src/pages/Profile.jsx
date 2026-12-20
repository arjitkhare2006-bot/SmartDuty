import { useState } from 'react';
import { UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { PageHeading } from '../components/Ui';
import { getErrorMessage } from '../services/api';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user.name, mobile: user.mobile || '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await updateProfile(form);
      toast('Profile updated');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return <div className="page-wrap">
    <PageHeading eyebrow="ACCOUNT" title="My profile" description="Review and update your account details." />
    <section className="panel profile-edit-panel">
      <div className="panel-heading">
        <div><h2>Personal details</h2><p>Your account information</p></div>
        <div className="form-heading-icon"><UserRound size={19} /></div>
      </div>
      <form className="form-stack profile-form" onSubmit={save}>
        <label>Full name<input required minLength="2" maxLength="100" autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
        <label>Email address<input type="email" disabled value={user.email} /></label>
        <label>Mobile number<input type="tel" maxLength="30" autoComplete="tel" value={form.mobile} onChange={(event) => setForm({ ...form, mobile: event.target.value })} /></label>
        {user.role === 'employee' && <label>Employee ID<input disabled value={user.employeeId || ''} /></label>}
        <label>Account role<input disabled value={user.role === 'admin' ? 'Administrator' : 'Employee'} /></label>
        {error && <div className="form-error">{error}</div>}
        <button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
      </form>
    </section>
  </div>;
}
