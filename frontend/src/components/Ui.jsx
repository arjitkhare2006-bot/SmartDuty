import { AlertCircle, CalendarDays, Clock3 } from 'lucide-react';

export function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>;
}

export function Loading() {
  return <div className="loading-block"><div className="spinner" /><span>Loading…</span></div>;
}

export function EmptyState({ title = 'Nothing here yet', text = 'There is no information to show right now.' }) {
  return <div className="empty-state"><div className="empty-icon"><CalendarDays size={23} /></div><strong>{title}</strong><span>{text}</span></div>;
}

export function ErrorState({ message, onRetry }) {
  return <div className="error-state"><AlertCircle size={19} /><span>{message}</span>{onRetry && <button onClick={onRetry}>Try again</button>}</div>;
}

export function DutyTime({ duty }) {
  return <span className="time-range"><Clock3 size={14} />{duty.startTime} – {duty.endTime}</span>;
}

export function dateKey(value) {
  return value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
}

export function localDateKey(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function dutyStatus(duty, today = localDateKey()) {
  const date = dateKey(duty.dutyDate);
  if (date < today) return 'Completed';
  if (date > today) return 'Upcoming';
  return 'Assigned';
}

export function dateLabel(date, options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) {
  const value = date instanceof Date ? date : new Date(`${String(date).slice(0, 10)}T12:00:00`);
  return new Intl.DateTimeFormat('en', options).format(value);
}
