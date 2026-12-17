import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import SiteFooter from '../components/SiteFooter'
import { useCursorGlow, usePrefersReducedMotion, useReveal } from '../hooks'

const CATS = {
  routine: { label: 'Routine', color: 'var(--lavender)', soft: 'var(--lavender-soft)' },
  meals: { label: 'Meals', color: 'var(--yellow)', soft: 'var(--yellow-soft)' },
  school: { label: 'School', color: 'var(--orange)', soft: 'var(--orange-soft)' },
  study: { label: 'Study', color: 'var(--orange)', soft: 'var(--orange-soft)' },
  personal: { label: 'Personal', color: 'var(--pink)', soft: 'var(--pink-soft)' },
}

const INITIAL_TASKS = [
  { time: '6:30 AM', name: 'Wake Up', cat: 'routine', status: 'completed' },
  { time: '7:00 AM', name: 'Breakfast', cat: 'meals', status: 'completed' },
  { time: '8:30 AM', name: 'Class: Design Systems', cat: 'school', status: 'completed' },
  { time: '10:30 AM', name: 'Study Block: Reading', cat: 'study', status: 'pending' },
  { time: '12:30 PM', name: 'Lunch', cat: 'meals', status: 'pending' },
  { time: '2:00 PM', name: 'Class: Statistics', cat: 'school', status: 'pending' },
  { time: '4:00 PM', name: 'Gym / Walk', cat: 'personal', status: 'pending' },
  { time: '7:00 PM', name: 'Dinner', cat: 'meals', status: 'pending' },
  { time: '8:30 PM', name: 'Project Work', cat: 'study', status: 'pending' },
  { time: '10:30 PM', name: 'Wind Down', cat: 'routine', status: 'pending' },
]

/* One array per weekday (Mon..Sun), one entry per slot. null = free. */
const SLOTS = ['8:30 AM', '10:30 AM', '12:30 PM', '2:00 PM', '4:00 PM', '7:00 PM', '8:30 PM']
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const DAY_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const WEEK = [
  [['Design Systems', 'school'], ['Study: Reading', 'study'], ['Lunch', 'meals'], ['Statistics', 'school'], ['Gym / Walk', 'personal'], ['Dinner', 'meals'], ['Project Work', 'study']],
  [['Algorithms', 'school'], ['Lab Prep', 'study'], ['Lunch', 'meals'], ['Databases', 'school'], ['Gym', 'personal'], ['Dinner', 'meals'], ['Project Work', 'study']],
  [['Design Systems', 'school'], ['Study: Reading', 'study'], ['Lunch', 'meals'], ['Statistics', 'school'], ['Walk', 'personal'], ['Dinner', 'meals'], ['Revision', 'study']],
  [['Design Systems', 'school'], ['Study: Reading', 'study'], ['Lunch', 'meals'], ['Statistics', 'school'], ['Gym / Walk', 'personal'], ['Dinner', 'meals'], ['Project Work', 'study']],
  [['Algorithms', 'school'], ['Study: Reading', 'study'], ['Lunch', 'meals'], ['Databases Lab', 'school'], ['Gym', 'personal'], ['Dinner', 'meals'], ['Weekly Review', 'study']],
  [null, ['Study Block', 'study'], ['Lunch', 'meals'], null, ['Gym', 'personal'], ['Dinner', 'meals'], ['Project Work', 'study']],
  [null, null, ['Lunch', 'meals'], null, ['Walk', 'personal'], ['Dinner', 'meals'], ['Plan the Week', 'study']],
]

const PRODUCTIVITY = [
  { day: 'Mon', value: 74 },
  { day: 'Tue', value: 88 },
  { day: 'Wed', value: 65 },
  { day: 'Thu', value: 92 },
  { day: 'Fri', value: 70 },
  { day: 'Sat', value: 55 },
  { day: 'Sun', value: 80 },
]

/* Tasks completed per hour (7 AM to 8 PM), one row per weekday Mon..Sun. 0 to 4. */
const HEAT_START = 7
const HEAT = [
  [0, 0, 1, 4, 4, 2, 0, 0, 2, 2, 0, 0, 1, 0],
  [0, 0, 2, 4, 4, 2, 2, 0, 2, 0, 0, 0, 0, 0],
  [0, 0, 2, 4, 4, 3, 2, 0, 0, 2, 2, 0, 0, 0],
  [0, 0, 2, 4, 2, 2, 0, 0, 2, 2, 0, 0, 0, 0],
  [0, 0, 0, 2, 4, 2, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 1, 2, 2, 1, 0, 0, 1, 0, 0, 1, 2, 0],
  [0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 2, 1, 0],
]
const HEAT_COLORS = ['rgba(16,23,63,.06)', '#F3D5E0', '#E7A6BF', '#D45C8A', '#C41E5C']

/* Last 14 days of completion %, oldest first. Last = today (null = in progress). */
const STREAK_DAYS = [72, 60, 81, 88, 74, 65, 90, 71, 76, 82, 79, 74, 85, null]
const STREAK_GOAL = 70

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
const hr12 = (h) => (h % 12 || 12) + (h < 12 ? ' AM' : ' PM')

const toMin = (t) => {
  const m = /(\d+):(\d+)\s*(AM|PM)/.exec(t)
  const h = (parseInt(m[1], 10) % 12) + (m[3] === 'PM' ? 12 : 0)
  return h * 60 + parseInt(m[2], 10)
}

const sortTasks = (list) => [...list].sort((a, b) => toMin(a.time) - toMin(b.time))

const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate()

/* Peak: the two-hour window with the most completions */
let bestH = 0
let bestSum = -1
for (let h = 0; h < 13; h++) {
  let sum = 0
  HEAT.forEach((row) => (sum += row[h] + row[h + 1]))
  if (sum > bestSum) {
    bestSum = sum
    bestH = h
  }
}
let peakDays = []
HEAT.forEach((row, d) => {
  if (row[bestH] >= 3 && row[bestH + 1] >= 3) peakDays.push(d)
})
if (!peakDays.length) {
  HEAT.forEach((row, d) => {
    if (row[bestH] + row[bestH + 1] >= 6) peakDays.push(d)
  })
}
const peakLabel =
  peakDays.length > 1
    ? DAY_NAMES[peakDays[0]] + '–' + DAY_NAMES[peakDays[peakDays.length - 1]]
    : peakDays.length
    ? DAY_NAMES[peakDays[0]]
    : 'Weekdays'
const peakText =
  'Your peak: ' + peakLabel + ', ' + hr12(HEAT_START + bestH) + ' – ' + hr12(HEAT_START + bestH + 2)
const peakTime = hr12(HEAT_START + bestH).replace(' ', ':00 ')

/* Streak */
let bestStreak = 0
let run = 0
STREAK_DAYS.forEach((v) => {
  if (v === null) return
  run = v >= STREAK_GOAL ? run + 1 : 0
  if (run > bestStreak) bestStreak = run
})
const streak = run

const INITIAL_SUGGESTIONS = [
  {
    id: 'focus',
    text: 'Your focus peaks around ' + hr12(HEAT_START + bestH) + '. Move “Study Block: Reading” to ' + peakTime + '?',
    color: 'var(--pink)',
  },
  {
    id: 'break',
    text: 'Add a 15-minute break at 3:30 PM, between Statistics and the gym?',
    color: 'var(--lavender)',
  },
  {
    id: 'winddown',
    text: 'Start winding down at 10:00 PM so tomorrow’s 6:30 AM wake-up feels easier?',
    color: 'var(--orange)',
  },
]

function applySuggestion(list, kind) {
  const next = list.map((t) => ({ ...t }))
  if (kind === 'focus') {
    next.forEach((t) => {
      if (t.name === 'Study Block: Reading') t.time = peakTime
    })
  } else if (kind === 'break') {
    next.push({ time: '3:30 PM', name: 'Short Break', cat: 'personal', status: 'pending' })
  } else {
    next.forEach((t) => {
      if (t.name === 'Wind Down') t.time = '10:00 PM'
    })
  }
  return sortTasks(next)
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */
export default function DashboardPage() {
  const wrapperRef = useRef(null)
  const spacerRef = useRef(null)
  const glowRef = useRef(null)
  const blobRef = useRef(null)
  const rootRef = useRef(null)
  const reduced = usePrefersReducedMotion()
  useCursorGlow(glowRef, '30%')
  useReveal(rootRef, '.reveal', 0.15)

  const [now] = useState(() => new Date())
  const [, setTick] = useState(0)
  const [tasks, setTasks] = useState(INITIAL_TASKS)
  const [filter, setFilter] = useState('all')
  const [viewY, setViewY] = useState(now.getFullYear())
  const [viewM, setViewM] = useState(now.getMonth())
  const [selected, setSelected] = useState(new Date(now.getFullYear(), now.getMonth(), now.getDate()))
  const [suggestions, setSuggestions] = useState(INITIAL_SUGGESTIONS)
  const navigate = useNavigate()

  const todayDow = (now.getDay() + 6) % 7 /* Monday = 0 */
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening'

  /* ---- effects: smooth scroll, parallax, ticking ---- */
  useEffect(() => {
    const wrapper = wrapperRef.current
    const spacer = spacerRef.current
    if (!wrapper || !spacer) return

    const setSpacerHeight = () => {
      spacer.style.height = wrapper.scrollHeight + 'px'
    }
    setSpacerHeight()
    let ro
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(setSpacerHeight)
      ro.observe(wrapper)
    } else {
      window.addEventListener('load', setSpacerHeight)
      window.addEventListener('resize', setSpacerHeight)
    }

    let current = window.scrollY || 0
    let raf = 0
    const frame = () => {
      const target = window.scrollY || window.pageYOffset || 0
      current += (target - current) * (reduced ? 1 : 0.09)
      if (Math.abs(target - current) < 0.05) current = target
      wrapper.style.transform = reduced ? 'none' : 'translateY(' + (-current).toFixed(2) + 'px)'
      const blob = blobRef.current
      if (blob) {
        const speed = parseFloat(blob.getAttribute('data-speed') || '') || 0.1
        blob.style.transform = 'translateY(' + (current * speed).toFixed(2) + 'px)'
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    /* refresh "Up next" countdown every 30s */
    const interval = window.setInterval(() => setTick((n) => n + 1), 30000)

    return () => {
      ro?.disconnect()
      cancelAnimationFrame(raf)
      window.clearInterval(interval)
    }
  }, [reduced])

  /* ---- derived: stats ---- */
  const completedCount = tasks.filter((t) => t.status === 'completed').length

  /* ---- derived: weekly timetable ---- */
  const monday = useMemo(
    () => new Date(now.getFullYear(), now.getMonth(), now.getDate() - todayDow),
    [now, todayDow]
  )
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6)
  const weekRange =
    monday.getDate() + ' ' + MONTHS[monday.getMonth()].slice(0, 3) + ' – ' +
    sunday.getDate() + ' ' + MONTHS[sunday.getMonth()].slice(0, 3) +
    ' · your classes, study blocks and routine.'

  /* ---- derived: calendar ---- */
  const first = new Date(viewY, viewM, 1)
  const lead = (first.getDay() + 6) % 7
  const daysInMonth = new Date(viewY, viewM + 1, 0).getDate()
  const selDow = (selected.getDay() + 6) % 7
  const selItems = []
  SLOTS.forEach((slot, r) => {
    const it = WEEK[selDow][r]
    if (it) selItems.push([slot, it])
  })

  /* ---- derived: Up next — first pending (not completed) task in time order ---- */
  const d = new Date()
  const nowMin = d.getHours() * 60 + d.getMinutes()
  const pendingSorted = tasks
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => t.status === 'pending')
    .sort((a, b) => toMin(a.t.time) - toMin(b.t.time))
  const nextPick = pendingSorted[0] || null
  const nextIdx = nextPick ? nextPick.i : -1
  const nextTask = nextPick ? nextPick.t : null
  let nextCount = 'All clear'
  if (nextTask) {
    const diff = toMin(nextTask.time) - nowMin
    nextCount =
      diff > 0
        ? 'in ' + (diff >= 60 ? Math.floor(diff / 60) + 'h ' + (diff % 60) + 'm' : diff + 'm')
        : diff === 0
        ? 'Starting now'
        : 'Overdue'
  }

  /* ---- handlers ---- */
  const toggleTask = (i) =>
    setTasks((prev) =>
      prev.map((t, idx) =>
        idx === i ? { ...t, status: t.status === 'completed' ? 'pending' : 'completed' } : t
      )
    )

  const markNextDone = () => {
    if (nextIdx < 0) return
    setTasks((prev) => prev.map((t, i) => (i === nextIdx ? { ...t, status: 'completed' } : t)))
  }

  const prevMonth = () => {
    if (viewM === 0) {
      setViewM(11)
      setViewY((y) => y - 1)
    } else setViewM((m) => m - 1)
  }
  const nextMonth = () => {
    if (viewM === 11) {
      setViewM(0)
      setViewY((y) => y + 1)
    } else setViewM((m) => m + 1)
  }
  const goToday = () => {
    setViewY(now.getFullYear())
    setViewM(now.getMonth())
    setSelected(new Date(now.getFullYear(), now.getMonth(), now.getDate()))
  }

  const acceptSuggestion = (s) => {
    setTasks((prev) => applySuggestion(prev, s.id))
    setSuggestions((prev) => prev.filter((x) => x.id !== s.id))
  }
  const dismissSuggestion = (s) =>
    setSuggestions((prev) => prev.filter((x) => x.id !== s.id))

  /* ---------------------------------------------------------------- */
  return (
    <div className="pg-dash" ref={rootRef}>
      <div id="wrapper" ref={wrapperRef}>
        <div className="blob-parallax" data-speed="0.12" ref={blobRef}>
          <div className="blob-shape blob-dash"></div>
        </div>
        <nav id="nav">
          <Link className="nav-logo" to="/">ScheduNova</Link>
          <div className="nav-right">
            <button type="button" className="nav-link"
              onClick={() => navigate('/nova')}>
              Talk To Due
            </button>
            <button type="button" className="nav-link" onClick={() => navigate('/login')}>Log Out</button>
            <button type="button" className="icon-btn" aria-label="Settings" onClick={() => navigate('/settings')}>
              <svg viewBox="0 0 24 24">
                <line x1="4" y1="6" x2="20" y2="6"></line>
                <circle cx="9" cy="6" r="2"></circle>
                <line x1="4" y1="12" x2="20" y2="12"></line>
                <circle cx="15" cy="12" r="2"></circle>
                <line x1="4" y1="18" x2="20" y2="18"></line>
                <circle cx="7" cy="18" r="2"></circle>
              </svg>
            </button>
          </div>
        </nav>

        <header className="dash-hero">
          <div className="page-glow" ref={glowRef}></div>
          <div className="shell">
            <p className="eyebrow">{greeting}</p>
            <h1 className="dash-title">Here’s your day, planned.</h1>
            <p className="dash-sub">
              Due built this schedule from your wake time, meals and classes — and keeps
              adjusting it as your day moves.
            </p>

            <div className="stats-row">
              <div className="stat-card glass reveal" style={{ '--accent': 'var(--lavender)' }}>
                <div className="stat-bar"></div>
                <div className="stat-num">{tasks.length}</div>
                <div className="stat-label">Tasks Today</div>
              </div>
              <div className="stat-card glass reveal reveal-d1" style={{ '--accent': 'var(--pink)' }}>
                <div className="stat-bar"></div>
                <div className="stat-num">{completedCount}</div>
                <div className="stat-label">Completed</div>
              </div>
              <div className="stat-card glass reveal reveal-d2" style={{ '--accent': 'var(--orange)' }}>
                <div className="stat-bar"></div>
                <div className="stat-num">{tasks.length - completedCount}</div>
                <div className="stat-label">Pending</div>
              </div>
              <div className="stat-card glass reveal reveal-d3" style={{ '--accent': 'var(--yellow)' }}>
                <div className="stat-bar"></div>
                <div className="stat-num">75%</div>
                <div className="stat-label">Weekly Avg</div>
              </div>
            </div>
          </div>
        </header>

        <main className="shell">
          {/* Up next */}
          <section className="next-card glass reveal">
            <div>
              <p className="next-label">Up next</p>
              <h2 className="next-name">
                {nextTask ? nextTask.name : 'You’re all done for today'}
              </h2>
              <p className="next-meta">
                {nextTask
                  ? nextTask.time + ' · ' + CATS[nextTask.cat].label
                  : 'Every task is checked off. Rest well.'}
              </p>
            </div>
            <div className="next-right">
              <span className="next-count">{nextCount}</span>
              {nextTask && (
                <button type="button" className="btn-pill" onClick={markNextDone}>
                  Mark done
                </button>
              )}
            </div>
          </section>

          {/* Today's schedule */}
          <section className="section-card glass reveal">
            <div className="card-head">
              <div>
                <h2 className="card-title">Today’s Schedule</h2>
                <p className="card-sub">
                  Due auto-built this from your routine. Check tasks off as you go.
                </p>
              </div>
            </div>

            <div className="filter-row">
              <div className="segmented">
                {['all', 'pending', 'completed'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={'seg-btn' + (filter === f ? ' active' : '')}
                    onClick={() => setFilter(f)}
                  >
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="table-wrap">
              <table className="schedule-table">
                <thead>
                  <tr>
                    <th scope="col">Time</th>
                    <th scope="col">Task</th>
                    <th scope="col">Category</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((t, i) => {
                    const cat = CATS[t.cat]
                    const hidden = filter !== 'all' && t.status !== filter
                    return (
                      <tr
                        key={t.time + t.name}
                        data-status={t.status}
                        className={hidden ? 'row-hidden' : undefined}
                      >
                        <td className="t-time">{t.time}</td>
                        <td>
                          <label className="task-check">
                            <input
                              type="checkbox"
                              checked={t.status === 'completed'}
                              onChange={() => toggleTask(i)}
                            />
                            <span className="task-name">{t.name}</span>
                          </label>
                        </td>
                        <td className="t-category">
                          <span className="cat-dot" style={{ '--dot': cat.color }}></span>
                          {cat.label}
                        </td>
                        <td>
                          <span className={'status-badge is-' + t.status}>
                            {t.status === 'completed' ? 'Completed' : 'Pending'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Weekly timetable */}
          <section className="section-card glass reveal">
            <div className="card-head">
              <div>
                <h2 className="card-title">Weekly Timetable</h2>
                <p className="card-sub">{weekRange}</p>
              </div>
            </div>
            <div className="legend">
              {Object.keys(CATS).map((k) => (
                <span key={k}>
                  <span className="cat-dot" style={{ '--dot': CATS[k].color }}></span>
                  {CATS[k].label}
                </span>
              ))}
            </div>
            <div className="week-scroll">
              <div className="week-grid">
                {DAY_NAMES.map((dn, c) => {
                  const dt = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + c)
                  const items = []
                  SLOTS.forEach((slot, r) => {
                    const it = WEEK[c][r]
                    if (it) items.push([slot, it])
                  })
                  const n = items.length
                  return (
                    <div key={dn} className={'day-card' + (c === todayDow ? ' is-today' : '')}>
                      <div className="day-top">
                        <span className="day-name">{dn}</span>
                        <span className="day-num">{dt.getDate()}</span>
                      </div>
                      <div className="day-count">
                        {(c === todayDow ? 'Today · ' : '') + n + (n === 1 ? ' task' : ' tasks')}
                      </div>
                      <ul className="day-list">
                        {items.map(([slot, it]) => (
                          <li key={slot} style={{ '--c': CATS[it[1]].color, '--cs': CATS[it[1]].soft }}>
                            <span className="d-time">{slot}</span>
                            <span className="d-name">{it[0]}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>

          {/* Monthly calendar */}
          <section className="section-card glass reveal">
            <div className="card-head">
              <div>
                <h2 className="card-title">Monthly Calendar</h2>
                <p className="card-sub">Pick a date to see how Due planned that day.</p>
              </div>
              <div className="cal-nav">
                <button type="button" className="icon-btn" aria-label="Previous month" onClick={prevMonth}>
                  <svg viewBox="0 0 24 24"><polyline points="15 6 9 12 15 18" /></svg>
                </button>
                <span className="cal-month" aria-live="polite">
                  {MONTHS[viewM] + ' ' + viewY}
                </span>
                <button type="button" className="icon-btn" aria-label="Next month" onClick={nextMonth}>
                  <svg viewBox="0 0 24 24"><polyline points="9 6 15 12 9 18" /></svg>
                </button>
                <button type="button" className="cal-today-btn" onClick={goToday}>
                  Today
                </button>
              </div>
            </div>

            <div className="cal-layout">
              <div>
                <div className="cal-dow" aria-hidden="true">
                  {DAY_NAMES.map((dn) => (
                    <span key={dn}>{dn}</span>
                  ))}
                </div>
                <div className="cal-grid">
                  {Array.from({ length: lead }).map((_, b) => (
                    <span key={'b' + b} className="cal-blank"></span>
                  ))}
                  {Array.from({ length: daysInMonth }).map((_, idx) => {
                    const day = idx + 1
                    const date = new Date(viewY, viewM, day)
                    const dow = (date.getDay() + 6) % 7
                    const seen = {}
                    const dots = []
                    WEEK[dow].forEach((it) => {
                      if (it && !seen[it[1]] && it[1] !== 'meals') {
                        seen[it[1]] = true
                        dots.push(it[1])
                      }
                    })
                    const cls =
                      'cal-cell' +
                      (dow > 4 ? ' is-weekend' : '') +
                      (sameDay(date, now) ? ' is-today' : '') +
                      (sameDay(date, selected) ? ' is-selected' : '')
                    return (
                      <button
                        key={day}
                        type="button"
                        className={cls}
                        aria-label={day + ' ' + MONTHS[viewM] + ' ' + viewY}
                        onClick={() => setSelected(new Date(viewY, viewM, day))}
                      >
                        <span className="cal-num">{day}</span>
                        <span className="cal-dots">
                          {dots.map((k) => (
                            <i key={k} style={{ '--dot': CATS[k].color, '--soft': CATS[k].soft }}></i>
                          ))}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <aside className="cal-detail" aria-live="polite">
                <div className="cd-num">{selected.getDate()}</div>
                <h3 className="cd-day" style={{ margin: '.5rem 0 0', fontWeight: 400 }}>
                  {DAY_FULL[selDow]}
                </h3>
                <p className="cd-sub">
                  {MONTHS[selected.getMonth()] +
                    ' ' +
                    selected.getFullYear() +
                    ' · ' +
                    selItems.length +
                    (selItems.length === 1 ? ' task' : ' tasks') +
                    (sameDay(selected, now) ? ' · today' : '')}
                </p>
                <ul className="cal-list">
                  {selItems.map(([slot, it]) => (
                    <li key={slot} style={{ '--cs': CATS[it[1]].soft }}>
                      <span className="cl-time">{slot}</span>
                      <span className="cl-name">{it[0]}</span>
                    </li>
                  ))}
                  {!selItems.length && (
                    <li style={{ '--cs': 'rgba(255,255,255,.4)' }}>
                      <span className="cl-name">Nothing planned. Ask Nova to fill this day.</span>
                    </li>
                  )}
                </ul>
              </aside>
            </div>
          </section>

          {/* Productivity chart */}
          <section className="section-card glass reveal">
            <div className="card-head">
              <div>
                <h2 className="card-title">This Week’s Productivity</h2>
                <p className="card-sub">How much of each day’s plan Due saw completed.</p>
              </div>
              <div className="chart-stat">
                <span className="chart-stat-value">
                  75% <span className="chart-stat-delta">+6%</span>
                </span>
                <span className="chart-stat-label">7-day average</span>
              </div>
            </div>

            <div className="chart-body">
              <div className="chart-grid" aria-hidden="true">
                {[0, 25, 50, 75, 100].map((v) => (
                  <div key={v} className="grid-line" style={{ bottom: v + '%' }}>
                    <span>{v}</span>
                  </div>
                ))}
              </div>
              <div className="chart-bars">
                {PRODUCTIVITY.map((p, i) => {
                  const today = i === todayDow
                  return (
                    <div
                      key={p.day}
                      className={'bar-col' + (today ? ' is-today-col' : '')}
                      tabIndex={0}
                    >
                      <div className="bar-tooltip">{p.day + ' — ' + p.value + '%'}</div>
                      {today && <span className="bar-value">{p.value + '%'}</span>}
                      <div
                        className={'bar-fill' + (today ? ' is-today' : '')}
                        style={{ height: p.value + '%' }}
                      ></div>
                      <span className="bar-day">{p.day.charAt(0)}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            <table className="sr-only">
              <caption>This week’s productivity by day</caption>
              <thead>
                <tr>
                  <th scope="col">Day</th>
                  <th scope="col">Completion</th>
                </tr>
              </thead>
              <tbody>
                {PRODUCTIVITY.map((p) => (
                  <tr key={p.day}>
                    <td>{p.day}</td>
                    <td>{p.value + '%'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* Heatmap */}
          <section className="section-card glass reveal">
            <div className="card-head">
              <div>
                <h2 className="card-title">When You Actually Get Things Done</h2>
                <p className="card-sub">Based on your task completion data.</p>
              </div>
            </div>
            <div className="heat-scroll">
              <div className="heat">
                <div className="heat-row heat-hours">
                  <span></span>
                  {Array.from({ length: 14 }).map((_, hh) => (
                    <span key={hh}>{(HEAT_START + hh) % 12 || 12}</span>
                  ))}
                </div>
                {HEAT.map((row, di) => (
                  <div className="heat-row" key={DAY_NAMES[di]}>
                    <span className={'heat-day' + (di === todayDow ? ' is-today' : '')}>
                      {DAY_NAMES[di]}
                    </span>
                    {row.map((v, h) => (
                      <div
                        key={h}
                        className="heat-cell"
                        style={{ '--hc': HEAT_COLORS[v] }}
                        title={
                          DAY_NAMES[di] + ', ' + hr12(HEAT_START + h) + ': ' + v + (v === 1 ? ' task' : ' tasks')
                        }
                      ></div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div className="heat-foot">
              <p className="heat-peak">{peakText}</p>
              <div className="heat-legend">
                <span>Less</span>
                {HEAT_COLORS.map((c) => (
                  <i key={c} style={{ '--hc': c }}></i>
                ))}
                <span>More</span>
              </div>
            </div>
          </section>

          {/* Streak + suggestions */}
          <div className="duo">
            <section className="section-card glass reveal">
              <h2 className="card-title">Streak</h2>
              <p className="card-sub">Days you finished 70% or more of the plan.</p>
              <div className="streak-top">
                <span className="streak-num">{streak}</span>
                <span className="streak-unit">day streak</span>
              </div>
              <div className="streak-grid">
                {STREAK_DAYS.map((v, i) => {
                  const last = i === STREAK_DAYS.length - 1
                  return (
                    <div
                      key={i}
                      className={
                        'sdot' +
                        (v !== null && v >= STREAK_GOAL ? ' hit' : '') +
                        (last ? ' is-today' : '')
                      }
                      title={v === null ? 'Today: in progress' : v + '% completed'}
                    ></div>
                  )
                })}
              </div>
              <p className="streak-note">
                {'Best streak: ' +
                  bestStreak +
                  ' days. Finish ' +
                  STREAK_GOAL +
                  '%+ today to reach ' +
                  (streak + 1) +
                  '.'}
              </p>
            </section>

            <section className="section-card glass reveal reveal-d1">
              <h2 className="card-title">Due’s Suggestions</h2>
              <p className="card-sub">Small changes based on your focus hours and routine.</p>
              <ul className="tip-list">
                {!suggestions.length && (
                  <li className="tip-empty">
                    You’re all caught up. Due will have new ideas tomorrow.
                  </li>
                )}
                {suggestions.map((s) => (
                  <li key={s.id} className="tip" style={{ '--c': s.color }}>
                    <p>{s.text}</p>
                    <div className="tip-actions">
                      <button type="button" className="btn-pill" onClick={() => acceptSuggestion(s)}>
                        Accept
                      </button>
                      <button type="button" className="btn-ghost" onClick={() => dismissSuggestion(s)}>
                        Dismiss
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </main>

        <SiteFooter />
      </div>
      <div id="scroll-spacer" ref={spacerRef}></div>
    </div>
  )
}
