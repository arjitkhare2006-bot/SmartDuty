import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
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

  return <div className="page-wrap"><PageHeading eyebrow="YOUR SCHEDULE" title="My schedule" description="Your weekly and monthly duty calendar." action={<div className="schedule-legend"><i /> Assigned shift</div>} />
    {loading ? <Loading /> : error ? <ErrorState message={error} onRetry={load} /> : <>
      <section className="panel calendar-panel"><div className="calendar-heading"><div><div className="eyebrow">MONTH VIEW</div><h2>{new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(month)}</h2></div><div className="calendar-controls"><button className="icon-button" aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft size={18} /></button><button className="button button-quiet today-button" onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>Today</button><button className="icon-button" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight size={18} /></button></div></div>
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
      <section className="panel history-panel"><div className="panel-heading"><div><h2>Previous duties</h2><p>Your completed duty history</p></div></div>
        {pastDuties.length ? <div className="table-scroll"><table><thead><tr><th>DATE</th><th>SHIFT</th><th>HOURS</th><th>STATUS</th><th>INSTRUCTIONS</th></tr></thead><tbody>{pastDuties.map((duty) => <tr key={duty._id}><td>{dateLabel(duty.dutyDate)}</td><td><span className="shift-pill">{duty.shift}</span></td><td><DutyTime duty={duty} /></td><td><span className="status-pill status-completed">{dutyStatus(duty, todayKey)}</span></td><td className="instruction-cell">{duty.instructions || '—'}</td></tr>)}</tbody></table></div> : <EmptyState title="No previous duties" text="Completed assignments will be listed here." />}
      </section>
    </>}
  </div>;
}
