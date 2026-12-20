import { ArrowRight, CalendarCheck, CalendarClock, CalendarDays, Users, UserRoundCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { DutyTime, EmptyState, ErrorState, Loading, PageHeading, dateKey, dutyStatus, localDateKey, dateLabel } from '../../components/Ui';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [state, setState] = useState({ loading: true, error: '', employees: [], duties: [] });
  const load = useCallback(async () => {
    setState((old) => ({ ...old, loading: true, error: '' }));
    try {
      const [employeesResponse, dutiesResponse] = await Promise.all([api.get('/employees'), api.get('/duties')]);
      setState({ loading: false, error: '', employees: employeesResponse.data.employees, duties: dutiesResponse.data.duties });
    } catch (error) {
      setState((old) => ({ ...old, loading: false, error: getErrorMessage(error) }));
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  const todayKey = localDateKey();
  const active = state.employees.filter((employee) => employee.isActive).length;
  const todays = state.duties.filter((duty) => dateKey(duty.dutyDate) === todayKey);
  const todaysByEmployee = new Map(todays.map((duty) => [duty.employeeId?._id, duty]));
  const pending = state.duties.filter((duty) => dateKey(duty.dutyDate) >= todayKey).length;
  const stats = [
    { title: 'Total employees', value: state.employees.length, icon: Users, tone: 'blue', note: 'People on your team' },
    { title: 'Active employees', value: active, icon: UserRoundCheck, tone: 'green', note: 'Currently active accounts' },
    { title: 'Total assigned duties', value: state.duties.length, icon: CalendarDays, tone: 'amber', note: 'All scheduled shifts' },
    { title: "Today's assigned duties", value: todays.length, icon: CalendarCheck, tone: 'violet', note: 'Scheduled for today' },
    { title: 'Upcoming assignments', value: pending, icon: CalendarClock, tone: 'amber', note: 'Today and coming up' }
  ];

  return <div className="page-wrap home-dashboard">
    <PageHeading eyebrow="TEAM OVERVIEW" title={`Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, ${user.name.split(' ')[0]}`} description="Here’s what’s happening across your team today." action={<Link className="button button-primary" to="/admin/duties"><CalendarDays size={17} /> Assign a duty</Link>} />
    {state.loading ? <Loading /> : state.error ? <ErrorState message={state.error} onRetry={load} /> : <>
      <div className="stats-grid">{stats.map(({ title, value, icon: Icon, tone, note }) => <div className="stat-card" key={title}><div className={`stat-icon ${tone}`}><Icon size={19} /></div><div className="stat-title">{title}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>)}</div>
      <div className="section-grid">
        <section className="panel"><div className="panel-heading"><div><h2>Today’s assignments</h2><p>{dateLabel(new Date(), { weekday: 'long', month: 'long', day: 'numeric' })}</p></div><Link className="text-link" to="/admin/duties">All schedules <ArrowRight size={15} /></Link></div>
          {state.employees.length ? <div className="table-scroll"><table><thead><tr><th>EMPLOYEE</th><th>EMAIL</th><th>EMPLOYEE ID</th><th>ASSIGNED DUTY</th><th>HOURS</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{state.employees.map((employee) => { const duty = todaysByEmployee.get(employee._id); const status = duty ? dutyStatus(duty, todayKey) : null; return <tr key={employee._id}><td><div className="person-cell"><div className="avatar avatar-table">{employee.name.slice(0, 1)}</div><div><strong>{employee.name}</strong></div></div></td><td>{employee.email}</td><td><span className="code-text">{employee.employeeId || '—'}</span></td><td>{duty ? <span className="shift-pill">{duty.shift}</span> : '—'}</td><td>{duty ? <DutyTime duty={duty} /> : '—'}</td><td>{status ? <span className={`status-pill status-${status.toLowerCase()}`}>{status}</span> : <span className="muted">{employee.isActive ? 'No duty' : 'Inactive'}</span>}</td><td><Link className="text-link" to="/admin/employees">Manage</Link></td></tr>; })}</tbody></table></div> : <EmptyState title="No employees yet" text="Employees will appear here after they register or an admin adds them." /> }
        </section>
        <section className="panel roster-panel"><div className="panel-heading"><div><h2>Team members</h2><p>Your people at a glance</p></div><Link className="text-link" to="/admin/employees">View all <ArrowRight size={15} /></Link></div>
          {state.employees.length ? <div className="roster-list">{state.employees.slice(0, 5).map((employee, index) => <div className="roster-item" key={employee._id}><div className={`avatar roster-avatar roster-${index % 4}`}>{employee.name.slice(0, 1)}</div><div className="roster-copy"><strong>{employee.name}</strong><span>{employee.employeeId}</span></div><span className={`status-dot ${employee.isActive ? 'online' : ''}`} title={employee.isActive ? 'Active' : 'Inactive'} /></div>)}</div> : <EmptyState title="No employees yet" text="New employees will appear here after registration." />}
        </section>
      </div>
    </>}
  </div>;
}
