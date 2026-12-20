import { CalendarDays, Clock3, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/Toast';
import { DutyTime, EmptyState, ErrorState, Loading, PageHeading, dateKey, dutyStatus, localDateKey, dateLabel } from '../../components/Ui';

const initialForm = { employeeId: '', dutyDate: '', startTime: '09:00', endTime: '17:00', shift: 'Morning', instructions: '' };
export default function Duties() {
  const [duties, setDuties] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [form, setForm] = useState(initialForm);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dutyResponse, employeeResponse] = await Promise.all([api.get('/duties'), api.get('/employees')]);
      setDuties(dutyResponse.data.duties);
      setAllEmployees(employeeResponse.data.employees);
      setEmployees(employeeResponse.data.employees.filter((employee) => employee.isActive));
    } catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  function beginEdit(duty) {
    setEditing(duty._id);
    setForm({
      employeeId: duty.employeeId?._id || duty.employeeId,
      dutyDate: dateKey(duty.dutyDate),
      startTime: duty.startTime,
      endTime: duty.endTime,
      shift: duty.shift,
      instructions: duty.instructions || ''
    });
    document.getElementById('duty-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function resetForm() { setForm(initialForm); setEditing(null); }
  async function save(event) {
    event.preventDefault();
    setBusy(true);
    try {
      if (editing) await api.put(`/duties/${editing}`, form);
      else await api.post('/duties', form);
      toast(editing ? 'Duty schedule updated' : 'Duty assigned successfully');
      resetForm();
      await load();
    } catch (requestError) { toast(getErrorMessage(requestError), 'error'); }
    finally { setBusy(false); }
  }
  async function remove(duty) {
    const name = duty.employeeId?.name || 'this employee';
    if (!window.confirm(`Delete the duty assigned to ${name} on ${dateLabel(duty.dutyDate)}?`)) return;
    try {
      await api.delete(`/duties/${duty._id}`);
      setDuties((items) => items.filter((item) => item._id !== duty._id));
      toast('Duty schedule deleted');
    } catch (requestError) { toast(getErrorMessage(requestError), 'error'); }
  }
  const filtered = duties.filter((duty) =>
    `${duty.employeeId?.name || ''} ${duty.employeeId?.employeeId || ''}`.toLowerCase().includes(search.toLowerCase()) &&
    (!employeeFilter || (duty.employeeId?._id || duty.employeeId) === employeeFilter) &&
    (!dateFilter || dateKey(duty.dutyDate) === dateFilter)
  );

  return <div className="page-wrap">
    <PageHeading eyebrow="SCHEDULING" title="Duty schedules" description="Assign, review, and update your team’s shifts." action={<a className="button button-primary" href="#duty-form"><Plus size={17} /> New assignment</a>} />
    <div className="duties-layout">
      <section className="panel duty-list-panel"><div className="list-toolbar"><div><h2>All schedules</h2><p>{filtered.length} of {duties.length} assignments</p></div><div className="search-box search-compact"><Search size={16} /><input aria-label="Search schedules" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Find an employee…" /></div></div>
        <div className="duty-filter-row"><label>Employee<select aria-label="Filter by employee" value={employeeFilter} onChange={(event) => setEmployeeFilter(event.target.value)}><option value="">All employees</option>{allEmployees.map((employee) => <option key={employee._id} value={employee._id}>{employee.name}</option>)}</select></label><label>Date<input aria-label="Filter by date" type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} /></label>{(employeeFilter || dateFilter) && <button className="text-link filter-clear" onClick={() => { setEmployeeFilter(''); setDateFilter(''); }}>Clear filters</button>}</div>
        {loading ? <Loading /> : error ? <ErrorState message={error} onRetry={load} /> : filtered.length ? <div className="table-scroll"><table><thead><tr><th>EMPLOYEE</th><th>DATE</th><th>SHIFT & HOURS</th><th>STATUS</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{filtered.map((duty) => { const status = dutyStatus(duty, localDateKey()); return <tr key={duty._id}><td><div className="person-cell"><div className="avatar avatar-table">{duty.employeeId?.name?.slice(0, 1) || '?'}</div><div><strong>{duty.employeeId?.name || 'Employee'}</strong><span>{duty.employeeId?.employeeId}</span></div></div></td><td>{dateLabel(duty.dutyDate)}</td><td><span className="shift-pill">{duty.shift}</span><div className="table-time"><DutyTime duty={duty} /></div></td><td><span className={`status-pill status-${status.toLowerCase()}`}>{status}</span></td><td><div className="row-actions"><button className="icon-button" aria-label="Edit duty" onClick={() => beginEdit(duty)}><Pencil size={16} /></button><button className="icon-button danger-icon" aria-label="Delete duty" onClick={() => remove(duty)}><Trash2 size={16} /></button></div></td></tr>; })}</tbody></table></div> : <EmptyState title="No duty schedules found" text={search || employeeFilter || dateFilter ? 'Try changing or clearing the filters.' : 'Create an assignment using the form.'} />}
      </section>
      <section className="panel assign-panel" id="duty-form"><div className="panel-heading"><div><span className="eyebrow">{editing ? 'UPDATE' : 'ASSIGNMENT'}</span><h2>{editing ? 'Edit duty' : 'Assign a duty'}</h2><p>Set an employee’s shift details.</p></div><div className="form-heading-icon"><CalendarDays size={20} /></div></div>
        <form className="form-stack" onSubmit={save}>
          <label>Employee<select required value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}><option value="">Select an employee</option>{employees.map((employee) => <option value={employee._id} key={employee._id}>{employee.name} · {employee.employeeId}</option>)}</select></label>
          <label>Duty date<input type="date" required value={form.dutyDate} onChange={(e) => setForm({ ...form, dutyDate: e.target.value })} /></label>
          <div className="form-row"><label>Starting time<input type="time" required value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} /></label><label>Ending time<input type="time" required value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} /></label></div>
          <label>Shift<select value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })}>{['Morning', 'Evening', 'Night', 'Custom'].map((shift) => <option key={shift}>{shift}</option>)}</select></label>
          <label>Instructions <span className="optional">Optional</span><textarea rows="3" maxLength="1000" placeholder="Add any useful notes for this shift…" value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} /></label>
          <div className="form-button-row">{editing && <button type="button" className="button button-quiet" onClick={resetForm}>Cancel</button>}<button className="button button-primary button-full" disabled={busy || employees.length === 0}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Assign duty'} {!busy && <Clock3 size={16} />}</button></div>
          {!employees.length && !loading && <div className="inline-hint">Add an active employee before assigning a schedule.</div>}
        </form>
      </section>
    </div>
  </div>;
}
