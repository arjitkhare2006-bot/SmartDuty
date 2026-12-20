import { ArrowRight, CalendarDays, Clock3, MapPin, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { DutyTime, EmptyState, ErrorState, Loading, PageHeading, dateKey, dutyStatus, localDateKey, dateLabel } from '../../components/Ui';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const [state, setState] = useState({ duties: [], loading: true, error: '' });
  const load = useCallback(async () => {
    setState((old) => ({ ...old, loading: true, error: '' }));
    try {
      const { data } = await api.get('/duties/my');
      setState({ duties: data.duties, loading: false, error: '' });
    } catch (error) { setState((old) => ({ ...old, loading: false, error: getErrorMessage(error) })); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const today = localDateKey();
  const todayDuty = state.duties.find((duty) => dateKey(duty.dutyDate) === today);
  const upcoming = state.duties.filter((duty) => dateKey(duty.dutyDate) > today).slice(0, 4);
  const past = state.duties.filter((duty) => dateKey(duty.dutyDate) < today).slice(-3).reverse();
  const weekday = new Intl.DateTimeFormat('en', { weekday: 'long' }).format(new Date());
  const firstName = user.name.split(' ')[0];

  return <div className="page-wrap employee-page home-dashboard">
    <PageHeading eyebrow="YOUR WORKSPACE" title={`Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, ${firstName}`} description={`It’s ${weekday} — here’s your schedule and what’s coming up.`} action={<div className="employee-id-chip"><span>EMPLOYEE ID</span><strong>{user.employeeId}</strong></div>} />
    {state.loading ? <Loading /> : state.error ? <ErrorState message={state.error} onRetry={load} /> : <>
      <section className={`today-duty-card ${todayDuty ? 'has-duty' : ''}`}>
        <div className="today-card-top"><div><div className="today-kicker"><span className="live-dot" /> TODAY’S DUTY</div><h2>{todayDuty ? todayDuty.shift : 'A day to make your own'}</h2><p><CalendarDays size={15} />{dateLabel(new Date(), { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p></div>{todayDuty && <span className="status-pill status-assigned">Assigned</span>}</div>
        {todayDuty ? <div className="today-duty-details"><div className="duty-detail"><span>STARTING TIME</span><strong>{todayDuty.startTime}</strong></div><div className="detail-divider" /><div className="duty-detail"><span>ENDING TIME</span><strong>{todayDuty.endTime}</strong></div><div className="detail-divider" /><div className="duty-detail"><span>SHIFT</span><strong>{todayDuty.shift}</strong></div></div> : <div className="no-duty-info"><Sparkles size={17} /><span>You don’t have a shift assigned for today. Enjoy the breathing room.</span></div>}
        {todayDuty?.instructions && <div className="instructions-box"><div className="instructions-icon"><MapPin size={16} /></div><div><span>NOTE FROM YOUR ADMIN</span><p>{todayDuty.instructions}</p></div></div>}
        <div className="today-card-bottom"><span><Clock3 size={15} /> Your schedule is managed by your administrator</span><Link to="/employee/schedule">View full schedule <ArrowRight size={15} /></Link></div>
      </section>
      <div className="employee-sections">
        <section className="panel schedule-panel"><div className="panel-heading"><div><h2>Coming up</h2><p>Your next scheduled shifts</p></div><Link to="/employee/schedule" className="text-link">Full schedule <ArrowRight size={15} /></Link></div>
          {upcoming.length ? <div className="upcoming-list">{upcoming.map((duty) => <div className="upcoming-item" key={duty._id}><div className="date-tile"><span>{dateLabel(duty.dutyDate, { month: 'short' })}</span><strong>{dateLabel(duty.dutyDate, { day: '2-digit' })}</strong></div><div className="upcoming-copy"><strong>{duty.shift} shift</strong><span><DutyTime duty={duty} /></span></div><span className="upcoming-weekday">{dateLabel(duty.dutyDate, { weekday: 'short' })}</span><span className="status-pill status-upcoming">{dutyStatus(duty, today)}</span></div>)}</div> : <EmptyState title="Nothing scheduled yet" text="Upcoming assignments from your admin will show up here." />}
        </section>
        <section className="panel profile-panel"><div className="panel-heading"><div><h2>Your profile</h2><p>Your account details</p></div><div className="form-heading-icon"><span className="avatar">{user.name.slice(0, 1)}</span></div></div><div className="profile-details"><div><span>FULL NAME</span><strong>{user.name}</strong></div><div><span>EMAIL ADDRESS</span><strong>{user.email}</strong></div><div><span>MOBILE NUMBER</span><strong>{user.mobile || 'Not provided'}</strong></div><div><span>EMPLOYEE ID</span><strong className="code-text">{user.employeeId}</strong></div></div><div className="profile-foot"><span className="status-pill status-active"><i />Account active</span><span>Contact your admin to update details</span></div></section>
      </div>
      {past.length > 0 && <section className="panel past-panel"><div className="panel-heading"><div><h2>Recently completed</h2><p>Your latest previous duties</p></div></div><div className="past-list">{past.map((duty) => <div className="past-item" key={duty._id}><span className="past-date">{dateLabel(duty.dutyDate)}</span><span className="shift-pill">{duty.shift}</span><DutyTime duty={duty} /><span className="status-pill status-completed">{dutyStatus(duty, today)}</span></div>)}</div></section>}
    </>}
  </div>;
}
