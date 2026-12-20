import { CalendarCheck, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Clock3 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../services/api';
import { DutyTime, EmptyState, ErrorState, Loading, PageHeading, dateKey, dutyStatus, localDateKey, dateLabel } from '../../components/Ui';

export default function EmployeeSchedule() {
  const [duties, setDuties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const load = useCallback(async () => {
    setLoading(true);
    try { const { data } = await api.get('/duties/my'); setDuties(data.duties); setError(''); }
    catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const monthDuties = duties.filter((duty) => {
    const [year, monthNumber] = dateKey(duty.dutyDate).split('-').map(Number);
    return year === month.getFullYear() && monthNumber === month.getMonth() + 1;
  });
  const daysCount = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const startOffset = (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7;
  const calendarDays = [...Array(startOffset).fill(null), ...Array.from({ length: daysCount }, (_, index) => index + 1)];
  const dutyForDay = (day) => monthDuties.find((duty) => Number(dateKey(duty.dutyDate).slice(8, 10)) === day);
  const today = new Date();
  const todayKey = localDateKey(today);
  const pastDuties = duties.filter((duty) => dateKey(duty.dutyDate) < todayKey).reverse();
  const upcomingDuties = duties.filter((duty) => dateKey(duty.dutyDate) >= todayKey);
  const monthLabel = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(month);

  return <div className="page-wrap schedule-page"><PageHeading eyebrow="YOUR SCHEDULE" title="My schedule" description="A clear view of your shifts, month by month." action={<div className="schedule-legend"><i /> Assigned shift</div>} />
    {loading ? <Loading /> : error ? <ErrorState message={error} onRetry={load} /> : <>
      <section className="schedule-overview" aria-label="Schedule summary">
        <article className="schedule-stat schedule-stat-primary"><span className="schedule-stat-icon"><CalendarDays size={18} /></span><div><span className="schedule-stat-label">This month</span><strong>{monthDuties.length}</strong><small>{monthDuties.length === 1 ? 'assigned shift' : 'assigned shifts'}</small></div></article>
        <article className="schedule-stat"><span className="schedule-stat-icon schedule-stat-upcoming"><Clock3 size={18} /></span><div><span className="schedule-stat-label">Coming up</span><strong>{upcomingDuties.length}</strong><small>{upcomingDuties.length === 1 ? 'upcoming shift' : 'upcoming shifts'}</small></div></article>
        <article className="schedule-stat"><span className="schedule-stat-icon schedule-stat-complete"><CheckCircle2 size={18} /></span><div><span className="schedule-stat-label">Completed</span><strong>{pastDuties.length}</strong><small>{pastDuties.length === 1 ? 'past shift' : 'past shifts'}</small></div></article>
      </section>
      <section className="panel calendar-panel"><div className="calendar-heading"><div className="calendar-title"><div className="calendar-title-icon"><CalendarCheck size={19} /></div><div><div className="eyebrow">MONTHLY CALENDAR</div><h2>{monthLabel}</h2><p>{monthDuties.length ? `${monthDuties.length} ${monthDuties.length === 1 ? 'shift' : 'shifts'} scheduled` : 'Your assigned shifts will appear here'}</p></div></div><div className="calendar-controls"><button className="icon-button" aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft size={18} /></button><button className="button button-quiet today-button" onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>Today</button><button className="icon-button" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight size={18} /></button></div></div>
        <div className="calendar-grid calendar-weekdays">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => <div key={day}>{day}</div>)}</div>
        <div className="calendar-grid calendar-days">{calendarDays.map((day, index) => {
          const duty = day ? dutyForDay(day) : null;
          const isToday = day && today.getFullYear() === month.getFullYear() && today.getMonth() === month.getMonth() && today.getDate() === day;
          return <div className={`calendar-cell ${!day ? 'calendar-empty' : ''} ${isToday ? 'calendar-today' : ''}`} key={`${day || 'blank'}-${index}`}>
            {day && <><span className="calendar-number">{day}</span>{duty && <div className="calendar-duty"><span>{duty.shift}</span><small>{duty.startTime} – {duty.endTime}</small></div>}</>}
          </div>;
        })}</div>
        {!monthDuties.length && <div className="calendar-empty-month"><CalendarDays size={17} /> No duties assigned for this month.</div>}
      </section>
      <section className="panel history-panel"><div className="panel-heading history-heading"><div><div className="eyebrow">YOUR SHIFT HISTORY</div><h2>Previous duties</h2><p>Keep track of the shifts you’ve completed.</p></div><span className="history-count">{pastDuties.length} {pastDuties.length === 1 ? 'shift' : 'shifts'}</span></div>
        {pastDuties.length ? <div className="table-scroll"><table><thead><tr><th>DATE</th><th>SHIFT</th><th>HOURS</th><th>STATUS</th><th>INSTRUCTIONS</th></tr></thead><tbody>{pastDuties.map((duty) => <tr key={duty._id}><td>{dateLabel(duty.dutyDate)}</td><td><span className="shift-pill">{duty.shift}</span></td><td><DutyTime duty={duty} /></td><td><span className="status-pill status-completed">{dutyStatus(duty, todayKey)}</span></td><td className="instruction-cell">{duty.instructions || '—'}</td></tr>)}</tbody></table></div> : <EmptyState title="No previous duties" text="Completed assignments will be listed here." />}
      </section>
    </>}
  </div>;
}
