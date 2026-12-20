import { Search, UserRoundPlus, Users, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/Toast';
import { EmptyState, ErrorState, Loading, PageHeading } from '../../components/Ui';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/employees', { params: search ? { search } : {} });
      setEmployees(data.employees);
    } catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setLoading(false); }
  }, [search]);
  useEffect(() => { const timer = window.setTimeout(load, 250); return () => window.clearTimeout(timer); }, [load]);

  async function saveEmployee(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.put(`/employees/${selected._id}`, { name: selected.name, mobile: selected.mobile });
      setEmployees((list) => list.map((item) => item._id === data.employee._id ? data.employee : item));
      setSelected(null);
      toast('Employee details updated');
    } catch (requestError) { toast(getErrorMessage(requestError), 'error'); }
    finally { setBusy(false); }
  }
  async function toggleActive(employee) {
    try {
      const { data } = await api.put(`/employees/${employee._id}`, { isActive: !employee.isActive });
      setEmployees((list) => list.map((item) => item._id === data.employee._id ? data.employee : item));
      toast(data.employee.isActive ? 'Employee activated' : 'Employee deactivated');
    } catch (requestError) { toast(getErrorMessage(requestError), 'error'); }
  }
  async function deactivate(employee) {
    if (!window.confirm(`Deactivate ${employee.name}? They will no longer be able to sign in.`)) return;
    try {
      const { data } = await api.delete(`/employees/${employee._id}`);
      setEmployees((list) => list.map((item) => item._id === data.employee._id ? data.employee : item));
      toast('Employee account deactivated');
    } catch (requestError) { toast(getErrorMessage(requestError), 'error'); }
  }

  return <div className="page-wrap">
    <PageHeading eyebrow="PEOPLE" title="Employees" description="Manage your team members and account access." action={<div className="count-chip"><Users size={16} /> {employees.length} members</div>} />
    <section className="panel table-panel">
      <div className="list-toolbar"><div><h2>All employees</h2><p>Employee profiles and account status</p></div><div className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or ID…" aria-label="Search employees" />{search && <button onClick={() => setSearch('')} aria-label="Clear search"><X size={15} /></button>}</div></div>
      {loading ? <Loading /> : error ? <ErrorState message={error} onRetry={load} /> : employees.length ? <div className="table-scroll"><table><thead><tr><th>EMPLOYEE</th><th>EMPLOYEE ID</th><th>CONTACT</th><th>JOINED</th><th>STATUS</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
        {employees.map((employee) => <tr key={employee._id}><td><div className="person-cell"><div className="avatar avatar-table">{employee.name.slice(0, 1).toUpperCase()}</div><div><strong>{employee.name}</strong><span>{employee.email}</span></div></div></td><td><span className="code-text">{employee.employeeId || '—'}</span></td><td>{employee.mobile || <span className="muted">Not provided</span>}</td><td>{new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(employee.createdAt))}</td><td><span className={`status-pill ${employee.isActive ? 'status-active' : 'status-inactive'}`}><i />{employee.isActive ? 'Active' : 'Inactive'}</span></td><td><div className="row-actions"><button className="small-action" onClick={() => setSelected({ ...employee })}>Edit</button><button className="small-action" onClick={() => toggleActive(employee)}>{employee.isActive ? 'Deactivate' : 'Activate'}</button>{employee.isActive && <button className="small-action danger-text" onClick={() => deactivate(employee)}>Disable</button>}</div></td></tr>)}
      </tbody></table></div> : <EmptyState title={search ? 'No matching employees' : 'No employees registered'} text={search ? 'Try another name or employee ID.' : 'Employees can create their accounts from the registration page.'} />}
    </section>
    {selected && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><div className="modal-card"><div className="modal-heading"><div><span className="eyebrow">EMPLOYEE PROFILE</span><h2>Edit employee</h2></div><button className="icon-button" onClick={() => setSelected(null)} aria-label="Close"><X size={18} /></button></div><form className="form-stack" onSubmit={saveEmployee}><label>Full name<input required minLength="2" maxLength="100" value={selected.name} onChange={(e) => setSelected({ ...selected, name: e.target.value })} /></label><label>Mobile number<input maxLength="30" value={selected.mobile || ''} onChange={(e) => setSelected({ ...selected, mobile: e.target.value })} /></label><label>Email address<input disabled value={selected.email} /></label><div className="modal-actions"><button type="button" className="button button-quiet" onClick={() => setSelected(null)}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'} <UserRoundPlus size={16} /></button></div></form></div></div>}
  </div>;
}
