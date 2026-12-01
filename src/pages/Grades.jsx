import { useMemo, useState } from 'react';
import { formatDateTime, formatRelativeDeadline, formatSubmissionTiming } from '../utils/formatDate';
import './Grades.css';

// ---- Sample data (all names/dates/values are sample data, per the proposal) ----
// Once Member 1's AppContext is merged, replace with shared data:
//   const { grades } = useApp();   ->   <Grades items={grades} />
const NOW = new Date();
const h = (n) => new Date(NOW.getTime() + n * 3600 * 1000);
const SAMPLE_GRADES = [
  { id: 1, course: 'COMP 013 – Human-Computer Interaction', title: 'Activity 3: Heuristic Evaluation', due: h(-60), submittedAt: h(-110), status: 'graded', score: 46, max: 50, feedback: 'Clear findings. Add severity ratings next time.' },
  { id: 2, course: 'COMP 013 – Human-Computer Interaction', title: 'Project Proposal', due: h(-20), submittedAt: h(-26), status: 'submitted' },
  { id: 3, course: 'COMP 013 – Human-Computer Interaction', title: 'Wireframe Draft', due: h(52), status: 'none' },
  { id: 4, course: 'COSC 105 – Data Structures', title: 'Lab 5: Linked Lists', due: h(-100), submittedAt: h(-96), status: 'graded', score: 38, max: 50, feedback: 'Good logic. Handle the empty-list case.' },
  { id: 5, course: 'COSC 105 – Data Structures', title: 'Quiz Reflection', due: h(-30), status: 'missing' },
  { id: 6, course: 'COSC 105 – Data Structures', title: 'Lab 6: Stacks and Queues', due: h(120), status: 'none' },
];

const pct = (g) => Math.round((g.score / g.max) * 100);
const plainWords = (p) =>
  p >= 90 ? 'Excellent work' : p >= 80 ? 'Very good' : p >= 70 ? 'Good' : p >= 60 ? 'Passing – review your feedback' : 'Needs improvement – talk to your instructor';

const BADGES = {
  graded:    { cls: 'graded',    icon: '✔', text: 'Graded' },
  submitted: { cls: 'submitted', icon: '⏳', text: 'Submitted – waiting for grade' },
  missing:   { cls: 'missing',   icon: '!', text: 'Missing – not submitted' },
  none:      { cls: 'none',      icon: '○', text: 'Not submitted yet' },
};

function Badge({ status }) {
  const b = BADGES[status] ?? BADGES.none;
  // Icon + text, so status never relies on color alone.
  return <span className={`badge badge--${b.cls}`}><span aria-hidden="true">{b.icon}</span>{b.text}</span>;
}

export default function Grades({ items = SAMPLE_GRADES, now = NOW }) {
  const [courseFilter, setCourseFilter] = useState('all');
  const courses = useMemo(() => [...new Set(items.map((i) => i.course))], [items]);

  const visible = items.filter((i) => courseFilter === 'all' || i.course === courseFilter);
  const byCourse = useMemo(() => {
    const m = new Map();
    visible.forEach((i) => m.set(i.course, [...(m.get(i.course) ?? []), i]));
    return [...m.entries()];
  }, [visible]);

  const graded = items.filter((i) => i.status === 'graded');
  const overall = graded.length ? Math.round(graded.reduce((s, g) => s + pct(g), 0) / graded.length) : null;
  const waiting = items.filter((i) => i.status === 'submitted').length;
  const missing = items.filter((i) => i.status === 'missing').length;

  return (
    <main className="grades" aria-labelledby="grades-title">
      <h1 id="grades-title">My Grades</h1>

      <section className="grades__summary" aria-label="Grade summary">
        <div className="stat stat--average">
          <div className="stat__label">Overall average</div>
          <div className="stat__value">{overall === null ? '—' : `${overall}%`}</div>
        </div>
        <div className="stat stat--compact">
          <div className="stat__label">Waiting for grade</div>
          <div className="stat__value">{waiting}</div>
        </div>
        <div className="stat stat--compact">
          <div className="stat__label">Missing work</div>
          <div className="stat__value">{missing}</div>
        </div>
      </section>

      <div className="grades__toolbar">
        <label htmlFor="course-filter">Show course:</label>
        <select id="course-filter" value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
          <option value="all">All courses</option>
          {courses.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Announces filter result changes to screen readers */}
      <p className="sr-only" role="status">{visible.length} {visible.length === 1 ? 'item' : 'items'} shown</p>

      {byCourse.length === 0 && <div className="empty">No grades to show yet.</div>}

      {byCourse.map(([course, rows], idx) => {
        const g = rows.filter((r) => r.status === 'graded');
        const avg = g.length ? Math.round(g.reduce((s, r) => s + pct(r), 0) / g.length) : null;
        const hid = `course-${idx}`;
        return (
          <section className="course" key={course} aria-labelledby={hid}>
            <div className="course__head">
              <h2 id={hid}>{course}</h2>
              <span className="course__avg">{avg === null ? 'No grade yet' : `Course average: ${avg}%`}</span>
            </div>
            <table>
              <caption className="sr-only">Grades for {course}</caption>
              <thead>
                <tr>
                  <th scope="col">Task</th>
                  <th scope="col">Status</th>
                  <th scope="col">Grade</th>
                  <th scope="col"><span className="sr-only">Action</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const p = r.status === 'graded' ? pct(r) : null;
                  return (
                    <tr key={r.id}>
                      <td data-label="Task">
                        <div className="task__title">{r.title}</div>
                        <div className="task__meta">
                          {r.submittedAt
                            ? `${formatSubmissionTiming(r.submittedAt, r.due)} · ${formatDateTime(r.submittedAt)}`
                            : `${formatRelativeDeadline(r.due, now)} · ${formatDateTime(r.due)}`}
                        </div>
                      </td>
                      <td data-label="Status"><Badge status={r.status} /></td>
                      <td data-label="Grade">
                        {p === null ? <span className="task__meta">Not graded yet</span> : (
                          <>
                            <span className="score">{r.score} / {r.max} ({p}%)</span>
                            <div className="task__meta">{plainWords(p)}</div>
                            <div className="bar" role="img" aria-label={`${p} percent`}><span style={{ width: `${p}%` }} /></div>
                            {r.feedback && <div className="feedback"><strong>Feedback:</strong> {r.feedback}</div>}
                          </>
                        )}
                      </td>
                      <td data-label="Action">
                        {(r.status === 'none' || r.status === 'missing') && (
                          <a className="link" href="#/assignment">Open task<span className="sr-only">: {r.title}</span></a>
                        )}
                        {r.status === 'submitted' && (
                          <a className="link" href="#/assignment">View submission<span className="sr-only">: {r.title}</span></a>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        );
      })}
    </main>
  );
}
