import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import SiteFooter from '../components/SiteFooter'
import { useCursorGlow } from '../hooks'

const TOTAL_STEPS = 9
const MAX_EVENTS = 6

const EYE_OPEN = (
  <>
    <path d="M1.5 12S5 5 12 5s10.5 7 10.5 7-3.5 7-10.5 7S1.5 12 1.5 12Z" />
    <circle cx="12" cy="12" r="3" />
  </>
)
const EYE_CLOSED = (
  <>
    <path d="M3 3l18 18" />
    <path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c7 0 10.5 7 10.5 7a13.5 13.5 0 0 1-3.1 3.9M6.6 6.6C3.6 8.5 1.5 12 1.5 12S5 19 12 19a10.7 10.7 0 0 0 4.9-1.2" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </>
)

function fmtTime(val) {
  if (!val) return '—'
  const [h, m] = val.split(':')
  const hh = parseInt(h, 10)
  const suffix = hh >= 12 ? 'PM' : 'AM'
  const h12 = hh % 12 === 0 ? 12 : hh % 12
  return `${h12}:${m} ${suffix}`
}

function fmtDate(val) {
  if (!val) return '—'
  const d = new Date(val + 'T00:00:00')
  if (isNaN(d.getTime())) return val
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function parseOptions(str) {
  return str.split('|')
}

/* ---------- small building blocks ---------- */

function PasswordInput({ id, value, onChange, placeholder, autoComplete }) {
  const [show, setShow] = useState(false)
  return (
    <div className="field-input">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        className="toggle-pass"
        aria-label={show ? 'Hide password' : 'Show password'}
        aria-pressed={show}
        onClick={() => setShow((v) => !v)}
      >
        <svg viewBox="0 0 24 24">{show ? EYE_CLOSED : EYE_OPEN}</svg>
      </button>
    </div>
  )
}

function ChipGroup({ name, mode, options, selected, onToggle }) {
  return (
    <div className="chips" data-name={name} data-mode={mode}>
      {parseOptions(options).map((opt) => (
        <button
          key={opt}
          type="button"
          className={`chip${selected.includes(opt) ? ' active' : ''}`}
          data-value={opt}
          onClick={() => onToggle(name, opt, mode === 'multi')}
        >
          {opt}
        </button>
      ))}
    </div>
  )
}

function TimeTrigger({ id, label, value, onOpen }) {
  return (
    <>
      <label className="field-label" id={`${id}-label`}>{label}</label>
      <button
        type="button"
        className="field-input picker-trigger"
        data-picker="time"
        aria-labelledby={`${id}-label`}
        onClick={(e) => onOpen('time', id, e.currentTarget)}
      >
        <span className={`picker-value${value ? '' : ' placeholder'}`}>
          {value ? fmtTime(value) : 'Select time'}
        </span>
        <svg className="picker-icon" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      </button>
    </>
  )
}

function DateTrigger({ labelId, pickerId, label, value, onOpen }) {
  return (
    <>
      <label className="field-label" id={`${labelId}-label`}>{label}</label>
      <button
        type="button"
        className="field-input picker-trigger"
        data-picker="date"
        aria-labelledby={`${labelId}-label`}
        onClick={(e) => onOpen('date', pickerId, e.currentTarget)}
      >
        <span className={`picker-value${value ? '' : ' placeholder'}`}>
          {value ? fmtDate(value) : 'Select date'}
        </span>
        <svg className="picker-icon" viewBox="0 0 24 24">
          <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
          <path d="M3.5 10h17M8 3v4M16 3v4" />
        </svg>
      </button>
    </>
  )
}

/* ---------- shared glass picker panels ---------- */

function TimePickerPanel({ open, value, onSelect, style, panelRef }) {
  if (!open) return null
  const options = []
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 15) {
      options.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
    }
  }
  return (
    <div className="picker-panel time-picker-panel glass" style={style} ref={panelRef}>
      <div className="time-picker-list">
        {options.map((v) => (
          <button
            key={v}
            type="button"
            className={`time-option${v === value ? ' selected' : ''}`}
            onClick={() => onSelect(v)}
          >
            {fmtTime(v)}
          </button>
        ))}
      </div>
    </div>
  )
}

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December']
const WEEKDAYS = ['S','M','T','W','T','F','S']

function DatePickerPanel({ open, value, view, onViewChange, onSelect, style, panelRef }) {
  if (!open) return null
  const { year, month } = view
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const now = new Date()
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

  const cells = []
  for (let i = 0; i < firstDay; i++) {
    cells.push(<span key={`e${i}`} className="date-cell empty"></span>)
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const v = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const cls = `date-cell${v === todayStr ? ' today' : ''}${v === value ? ' selected' : ''}`
    cells.push(
      <button key={v} type="button" className={cls} onClick={() => onSelect(v)}>
        {d}
      </button>
    )
  }

  return (
    <div className="picker-panel date-picker-panel glass" style={style} ref={panelRef}>
      <div className="date-picker-header">
        <button
          type="button"
          className="date-nav"
          aria-label="Previous month"
          onClick={() => onViewChange(month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 })}
        >
          ‹
        </button>
        <span className="date-picker-title">{MONTH_NAMES[month]} {year}</span>
        <button
          type="button"
          className="date-nav"
          aria-label="Next month"
          onClick={() => onViewChange(month === 11 ? { year: year + 1, month: 0 } : { year, month: month + 1 })}
        >
          ›
        </button>
      </div>
      <div className="date-picker-weekdays">
        {WEEKDAYS.map((w, i) => <span key={i}>{w}</span>)}
      </div>
      <div className="date-picker-grid">{cells}</div>
    </div>
  )
}

/* ================================================================ */

export default function SignupPage() {
  const rootRef = useRef(null)
  const glowRef = useRef(null)
  useCursorGlow(glowRef)

  const [step, setStep] = useState(1)
  const [note, setNote] = useState('')

  const [form, setForm] = useState({
    userid: '', password: '', confirm: '',
    studyOther: '', year: '', branch: '', respOther: '',
    afterWake: '', afterReturn: '', responsibilities: '', evening: '',
    weekendNotes: '', maketimeOther: '',
  })
  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const setFieldVal = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  // chips: name -> array of selected option values
  const [chips, setChips] = useState({})
  const toggleChip = (name, opt, multi) => {
    setChips((c) => {
      const cur = c[name] || []
      let next
      if (multi) {
        next = { ...c, [name]: cur.includes(opt) ? cur.filter((x) => x !== opt) : [...cur, opt] }
      } else {
        next = { ...c, [name]: cur.includes(opt) ? [] : [opt] }
      }
      // year/grade options depend on the study level — reset when it changes
      if (name === 'study') next = { ...next, year: [] }
      return next
    })
  }
  const chipVals = (name) => chips[name] || []

  function yearOptions() {
    const study = chipVals('study')[0]
    if (study === 'School') {
      return Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`).join('|')
    }
    if (study === 'Postgraduate') {
      return '1st Year|2nd Year'
    }
    return '1st Year|2nd Year|3rd Year|4th Year'
  }

  // time fields: id -> 'HH:MM'
  const [times, setTimes] = useState({})
  const setTime = (id, v) => setTimes((t) => ({ ...t, [id]: v }))

  const [weekend, setWeekend] = useState(null)
  const [control, setControl] = useState(50)
  const [files, setFiles] = useState([])
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef(null)
  const navigate = useNavigate()

  const [events, setEvents] = useState([])
  const eventSeq = useRef(0)

  // picker state
  const [picker, setPicker] = useState(null) // {kind, id, top, left}
  const [dateView, setDateView] = useState(() => {
    const n = new Date()
    return { year: n.getFullYear(), month: n.getMonth() }
  })
  const pickerRef = useRef(null)

  function openPicker(kind, id, triggerEl) {
    const rect = triggerEl.getBoundingClientRect()
    const width = kind === 'date' ? 280 : 230
    let top = rect.bottom + 8
    let left = rect.left
    const maxLeft = window.innerWidth - width - 12
    if (left > maxLeft) left = Math.max(12, maxLeft)
    if (top + 300 > window.innerHeight) top = Math.max(12, rect.top - 8 - 300)
    if (kind === 'date') {
      const cur = kind === 'date' ? (events.find((ev) => ev.key === id)?.date || '') : ''
      const base = cur ? new Date(cur + 'T00:00:00') : new Date()
      setDateView({ year: base.getFullYear(), month: base.getMonth() })
    }
    setPicker({ kind, id, top, left })
  }

  function closePicker() {
    setPicker(null)
  }

  function selectPickerValue(v) {
    if (!picker) return
    if (picker.kind === 'time') {
      setTime(picker.id, v)
    } else {
      setEvents((evs) => evs.map((ev) => (ev.key === picker.id ? { ...ev, date: v } : ev)))
    }
    closePicker()
  }

  // close picker on outside click / Escape / resize
  useEffect(() => {
    const onDocClick = (e) => {
      if (pickerRef.current && pickerRef.current.contains(e.target)) return
      if (e.target.closest && e.target.closest('.picker-trigger')) return
      closePicker()
    }
    const onKey = (e) => { if (e.key === 'Escape') closePicker() }
    const onResize = () => {
      // keep simple: close on resize
      closePicker()
    }
    document.addEventListener('click', onDocClick)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('click', onDocClick)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [picker])

  function addFiles(list) {
    const arr = Array.from(list || [])
    setFiles((f) => [...f, ...arr])
  }

  function addEvent() {
    if (events.length >= MAX_EVENTS) return
    eventSeq.current += 1
    setEvents((evs) => [...evs, { key: `event-${eventSeq.current}-${Date.now()}`, name: '', date: '', time: '', type: [], imp: [] }])
  }

  function updateEvent(key, patch) {
    setEvents((evs) => evs.map((ev) => (ev.key === key ? { ...ev, ...patch } : ev)))
  }

  function removeEvent(key) {
    setEvents((evs) => evs.filter((ev) => ev.key !== key))
  }

  function validateStep(n) {
    if (n === 1) {
      if (!form.userid.trim()) return 'Enter a User ID to continue.'
      if (form.password.length < 6) return 'Password must be at least 6 characters.'
      if (form.password !== form.confirm) return 'Passwords don’t match.'
      return null
    }
    if (n === 2) {
      if (!chipVals('study').length) return 'Tell us what you’re currently studying.'
      if (!chipVals('year').length) return 'Tell us your year of study.'
      if (!form.branch.trim()) return 'Tell us your course or branch.'
      if (!chipVals('resp').length) return 'Pick at least one academic responsibility.'
      return null
    }
    if (n === 3) {
      if (!times['wake-time']) return 'Let us know your usual wake-up time.'
      return null
    }
    if (n === 4) {
      if (!times['sleep-time']) return 'Let us know when you usually go to sleep.'
      if (!weekend) return 'Tell us whether your weekend looks different.'
      return null
    }
    if (n === 5) {
      if (!chipVals('productive').length) return 'Pick when you feel most productive.'
      return null
    }
    if (n === 8) {
      if (!chipVals('fallback').length) return 'Choose what Due should do if a plan slips.'
      if (!chipVals('reminders').length) return 'Choose how you’d like reminders.'
      return null
    }
    return null
  }

  function controlLabel(v) {
    v = parseInt(v, 10)
    if (v < 34) return 'I plan, Due assists'
    if (v < 67) return 'Balanced'
    return 'Due leads planning'
  }

  function joinOr(arr, fallback) {
    return arr.length ? arr.join(', ') : fallback
  }

  const summaryRows = (() => {
    const study = chipVals('study')[0] || '—'
    const rows = [
      ['User ID', form.userid.trim() || '—'],
      ['Studying', [study, chipVals('year')[0] || '', form.branch.trim()].filter((x) => x && x !== '—').join(' · ') || '—'],
      ['Responsibilities', joinOr(chipVals('resp'), '—')],
      ['Wake-up', fmtTime(times['wake-time'])],
      ['Leave / return', fmtTime(times['leave-time']) + ' / ' + fmtTime(times['return-time'])],
      ['Sleep', fmtTime(times['sleep-time'])],
      ['Most productive', chipVals('productive')[0] || '—'],
      ['Making time for', joinOr(chipVals('maketime'), '—')],
      ['Timetable', files.length ? files.map((f) => f.name).join(', ') : 'Not uploaded yet'],
    ]
    const evs = events
      .filter((ev) => ev.name.trim())
      .map((ev) => `${ev.name.trim()}${ev.date ? ' — ' + fmtDate(ev.date) : ''}${ev.imp[0] ? ' (' + ev.imp[0] + ')' : ''}`)
    rows.push(['Upcoming events', evs.length ? evs : 'None added'])
    rows.push(['Due’s control', controlLabel(control)])
    rows.push(['If a plan slips', chipVals('fallback')[0] || '—'])
    rows.push(['Reminders', chipVals('reminders')[0] || '—'])
    return rows
  })()

  function goNext() {
    if (step === TOTAL_STEPS) {
      navigate('/dashboard')
      return
    }
    const error = validateStep(step)
    if (error) {
      setNote(error)
      return
    }
    setNote('')
    setStep((s) => Math.min(TOTAL_STEPS, s + 1))
  }

  function goBack() {
    setNote('')
    setStep((s) => Math.max(1, s - 1))
  }

  function onStepsKeyDown(e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'range') {
      e.preventDefault()
      goNext()
    }
  }

  const stepAccents = {
    1: 'var(--lavender)', 2: 'var(--pink)', 3: 'var(--orange)', 4: 'var(--yellow)',
    5: 'var(--lavender)', 6: 'var(--pink)', 7: 'var(--orange)', 8: 'var(--yellow)', 9: 'var(--navy)',
  }
  const stepTitles = {
    1: 'Create Your Account',
    2: 'About You',
    3: 'Your Typical Day',
    4: 'After College, Into the Night',
    5: 'Your Energy & Priorities',
    6: 'Your College/School Timetable',
    7: 'What’s Coming Up?',
    8: 'How Should Due Work With You?',
    9: 'You’re All Set',
  }
  const stepSubs = {
    1: 'Start with the basics — we’ll learn your rhythm next.',
    2: 'Just what Due needs to understand your context.',
    3: 'Walk Due through a typical weekday — starting with your morning.',
    4: 'The rest of your day, from coming home to sleep.',
    5: 'So Due can place the right things at the right time.',
    6: 'Upload your timetable so Due can understand your fixed commitments. You can skip this and add it later.',
    7: 'What do you have coming up this week? Add real commitments Due should plan around. You can skip this and add them later.',
    8: 'Your preferences, so Due fits around you — not the other way round.',
    9: 'Due has learned your rhythm. Here’s what we’ve got.',
  }

  return (
    <div className="pg-auth pg-signup" ref={rootRef}>
      <div className="blob-field" aria-hidden="true">
        <div className="blob-shape blob-a"></div>
        <div className="blob-shape blob-b"></div>
      </div>
      <div className="page-glow" ref={glowRef}></div>

      <div className="page">
        <div className="top-bar">
          <Link className="brand" to="/">ScheduNova</Link>
          <Link className="back-link" to="/">Back to Home</Link>
        </div>

        <main className="auth-wrap">
          <div className="auth-card glass">

            <div className="stepper">
              <p className="step-label">Step {step} of {TOTAL_STEPS}</p>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}></div>
              </div>
            </div>

            <div className="steps" onKeyDown={onStepsKeyDown}>
              {step === 1 && (
                <section className="step active" style={{ '--accent': stepAccents[1] }}>
                  <div className="step-accent"></div>
                  <h1 className="auth-title">{stepTitles[1]}</h1>
                  <p className="auth-sub">{stepSubs[1]}</p>
                  <div className="field-group">
                    <div className="field">
                      <label className="field-label" htmlFor="su-userid">User ID</label>
                      <div className="field-input">
                        <input id="su-userid" type="text" autoComplete="username" placeholder="you@schedunova.com"
                          value={form.userid} onChange={setField('userid')} />
                      </div>
                    </div>
                    <div className="field">
                      <label className="field-label" htmlFor="su-password">Password</label>
                      <PasswordInput id="su-password" value={form.password} onChange={(v) => setFieldVal('password', v)}
                        placeholder="At least 6 characters" autoComplete="new-password" />
                    </div>
                    <div className="field">
                      <label className="field-label" htmlFor="su-confirm">Confirm Password</label>
                      <PasswordInput id="su-confirm" value={form.confirm} onChange={(v) => setFieldVal('confirm', v)}
                        placeholder="Re-enter your password" autoComplete="new-password" />
                    </div>
                  </div>
                </section>
              )}

              {step === 2 && (
                <section className="step active" style={{ '--accent': stepAccents[2] }}>
                  <div className="step-accent"></div>
                  <h1 className="auth-title">{stepTitles[2]}</h1>
                  <p className="auth-sub">{stepSubs[2]}</p>
                  <div className="field-group">
                    <div className="field">
                      <span className="field-label">What are you currently studying?</span>
                      <ChipGroup name="study" mode="single" options="School|Undergraduate|Postgraduate|Other"
                        selected={chipVals('study')} onToggle={toggleChip} />
                      {chipVals('study').includes('Other') && (
                        <div className="field-input"><input type="text" placeholder="Please specify"
                          value={form.studyOther} onChange={setField('studyOther')} /></div>
                      )}
                    </div>
                    <div className="field">
                      <span className="field-label">
                        {chipVals('study')[0] === 'School' ? 'What grade are you in?' : 'What year of study are you in?'}
                      </span>
                      <ChipGroup name="year" mode="single" options={yearOptions()}
                        selected={chipVals('year')} onToggle={toggleChip} />
                    </div>
                    <div className="field">
                      <label className="field-label" htmlFor="branch">What is your course/branch?</label>
                      <div className="field-input"><input id="branch" type="text" placeholder="e.g. Computer Engineering, Science stream"
                        value={form.branch} onChange={setField('branch')} /></div>
                    </div>
                    <div className="field">
                      <span className="field-label">What are your main academic responsibilities?</span>
                      <ChipGroup name="resp" mode="multi"
                        options="Classes|Assignments|Projects|Labs|Exams|Research|Internship / placement prep / part-time|Other"
                        selected={chipVals('resp')} onToggle={toggleChip} />
                      {chipVals('resp').includes('Other') && (
                        <div className="field-input"><input type="text" placeholder="Please specify"
                          value={form.respOther} onChange={setField('respOther')} /></div>
                      )}
                    </div>
                  </div>
                </section>
              )}

              {step === 3 && (
                <section className="step active" style={{ '--accent': stepAccents[3] }}>
                  <div className="step-accent"></div>
                  <h1 className="auth-title">{stepTitles[3]}</h1>
                  <p className="auth-sub">{stepSubs[3]}</p>
                  <div className="field-group">
                    <div className="field">
                      <TimeTrigger id="wake-time" label="What time do you usually wake up?"
                        value={times['wake-time']} onOpen={openPicker} />
                    </div>
                    <div className="field">
                      <label className="field-label" htmlFor="after-wake">What do you usually do after waking up?</label>
                      <div className="field-input"><input id="after-wake" type="text" placeholder="e.g. Phone, workout, chai, get ready"
                        value={form.afterWake} onChange={setField('afterWake')} /></div>
                    </div>
                    <div className="field">
                      <span className="field-label">How long does your morning routine usually take?</span>
                      <ChipGroup name="routine" mode="single" options="Under 30 min|30–60 min|1–2 hours|2+ hours"
                        selected={chipVals('routine')} onToggle={toggleChip} />
                    </div>
                    <div className="field">
                      <TimeTrigger id="leave-time" label="What time do you usually leave for school/college?"
                        value={times['leave-time']} onOpen={openPicker} />
                    </div>
                    <div className="field">
                      <span className="field-label">How do you usually travel?</span>
                      <ChipGroup name="travel" mode="single"
                        options="Walk|Bicycle|Bus|Train / Metro|Two-wheeler|Car / Cab|I live on campus"
                        selected={chipVals('travel')} onToggle={toggleChip} />
                    </div>
                    <div className="field">
                      <span className="field-label">How long does your commute take?</span>
                      <ChipGroup name="commute" mode="single" options="Under 15 min|15–30 min|30–60 min|1+ hour"
                        selected={chipVals('commute')} onToggle={toggleChip} />
                    </div>
                  </div>
                </section>
              )}

              {step === 4 && (
                <section className="step active" style={{ '--accent': stepAccents[4] }}>
                  <div className="step-accent"></div>
                  <h1 className="auth-title">{stepTitles[4]}</h1>
                  <p className="auth-sub">{stepSubs[4]}</p>
                  <div className="field-group">
                    <div className="field">
                      <TimeTrigger id="return-time" label="What time do you usually return home?"
                        value={times['return-time']} onOpen={openPicker} />
                    </div>
                    <div className="field">
                      <label className="field-label" htmlFor="after-return">What do you usually do after returning?</label>
                      <div className="field-input"><input id="after-return" type="text" placeholder="e.g. Rest, snack, nap, family time"
                        value={form.afterReturn} onChange={setField('afterReturn')} /></div>
                    </div>
                    <div className="field">
                      <label className="field-label" htmlFor="responsibilities">Any regular responsibilities after school/college?</label>
                      <div className="field-input"><input id="responsibilities" type="text" placeholder="e.g. Tuition, part-time job, chores, none"
                        value={form.responsibilities} onChange={setField('responsibilities')} /></div>
                    </div>
                    <div className="field">
                      <span className="field-label">When do you usually study outside classes?</span>
                      <ChipGroup name="study-when" mode="multi"
                        options="Early morning|Afternoon|Evening|Late night|It varies"
                        selected={chipVals('study-when')} onToggle={toggleChip} />
                    </div>
                    <div className="field">
                      <span className="field-label">When do you usually have free/personal time?</span>
                      <ChipGroup name="free-when" mode="multi"
                        options="Morning|Afternoon|Evening|Late night|It varies"
                        selected={chipVals('free-when')} onToggle={toggleChip} />
                    </div>
                    <div className="field">
                      <label className="field-label" htmlFor="evening">What activities do you normally do in the evening?</label>
                      <div className="field-input"><input id="evening" type="text" placeholder="e.g. Gym, walk, gaming, dinner with family"
                        value={form.evening} onChange={setField('evening')} /></div>
                    </div>
                    <div className="field">
                      <TimeTrigger id="sleep-time" label="What time do you usually go to sleep?"
                        value={times['sleep-time']} onOpen={openPicker} />
                    </div>
                  </div>

                  <div className="qa-block">
                    <div className="qa-row">
                      <span className="qa-text">Is your weekend schedule different?</span>
                      <div className="segmented">
                        <button type="button" className={`seg-btn${weekend === 'yes' ? ' active' : ''}`}
                          onClick={() => setWeekend('yes')}>Yes</button>
                        <button type="button" className={`seg-btn${weekend === 'no' ? ' active' : ''}`}
                          onClick={() => setWeekend('no')}>No, it’s similar</button>
                      </div>
                    </div>
                    <div className="qa-time" hidden={weekend !== 'yes'}>
                      <div className="field-group">
                        <div className="field">
                          <TimeTrigger id="weekend-wake" label="Weekend wake-up time"
                            value={times['weekend-wake']} onOpen={openPicker} />
                        </div>
                        <div className="field">
                          <TimeTrigger id="weekend-sleep" label="Weekend bedtime"
                            value={times['weekend-sleep']} onOpen={openPicker} />
                        </div>
                        <div className="field">
                          <label className="field-label" htmlFor="weekend-notes">How does your weekend usually look?</label>
                          <div className="field-input"><input id="weekend-notes" type="text" placeholder="e.g. Late mornings, catch-up study, outings"
                            value={form.weekendNotes} onChange={setField('weekendNotes')} /></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {step === 5 && (
                <section className="step active" style={{ '--accent': stepAccents[5] }}>
                  <div className="step-accent"></div>
                  <h1 className="auth-title">{stepTitles[5]}</h1>
                  <p className="auth-sub">{stepSubs[5]}</p>
                  <div className="field-group">
                    <div className="field">
                      <span className="field-label">When during the day do you usually feel most productive?</span>
                      <ChipGroup name="productive" mode="single" options="Morning|Afternoon|Evening|Night|It varies"
                        selected={chipVals('productive')} onToggle={toggleChip} />
                    </div>
                    <div className="field">
                      <span className="field-label">What would you like to make time for outside academics?</span>
                      <ChipGroup name="maketime" mode="multi"
                        options="Exercise|Hobbies|Reading|Learning new skills|Personal projects|Friends / social time|Family|Relaxation|Other"
                        selected={chipVals('maketime')} onToggle={toggleChip} />
                      {chipVals('maketime').includes('Other') && (
                        <div className="field-input"><input type="text" placeholder="Please specify"
                          value={form.maketimeOther} onChange={setField('maketimeOther')} /></div>
                      )}
                    </div>
                  </div>
                </section>
              )}

              {step === 6 && (
                <section className="step active" style={{ '--accent': stepAccents[6] }}>
                  <div className="step-accent"></div>
                  <h1 className="auth-title">{stepTitles[6]}</h1>
                  <p className="auth-sub">{stepSubs[6]}</p>
                  <div
                    className={`dropzone${dragging ? ' drag' : ''}`}
                    tabIndex={0}
                    role="button"
                    aria-label="Upload timetable"
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        fileInputRef.current?.click()
                      }
                    }}
                    onDragEnter={(e) => { e.preventDefault(); setDragging(true) }}
                    onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                    onDragLeave={(e) => { e.preventDefault(); setDragging(false) }}
                    onDrop={(e) => {
                      e.preventDefault()
                      setDragging(false)
                      if (e.dataTransfer?.files) addFiles(e.dataTransfer.files)
                    }}
                  >
                    <svg viewBox="0 0 24 24"><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-3" /></svg>
                    <span className="drop-title">Drop your timetable here, or browse</span>
                    <span className="drop-sub">PDF, image, or Excel/CSV</span>
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept=".pdf,image/*,.csv,.xls,.xlsx"
                    multiple
                    hidden
                    onChange={(e) => { addFiles(e.target.files); e.target.value = '' }}
                  />
                  <div className="file-list">
                    {files.map((f, i) => (
                      <div className="file-item" key={`${f.name}-${i}`}>
                        <span>{f.name}</span>
                        <button type="button" className="remove-event" aria-label="Remove file"
                          onClick={() => setFiles((fs) => fs.filter((_, j) => j !== i))}>&times;</button>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {step === 7 && (
                <section className="step active" style={{ '--accent': stepAccents[7] }}>
                  <div className="step-accent"></div>
                  <h1 className="auth-title">{stepTitles[7]}</h1>
                  <p className="auth-sub">{stepSubs[7]}</p>
                  <div className="event-list">
                    {events.map((ev) => (
                      <div className="event-item" key={ev.key}>
                        <div className="event-head">
                          <span className="field-label">Event</span>
                          <button type="button" className="remove-event" aria-label="Remove event"
                            onClick={() => removeEvent(ev.key)}>&times;</button>
                        </div>
                        <div className="event-row">
                          <div className="field">
                            <label className="field-label" htmlFor={`name-${ev.key}`}>Event Name</label>
                            <div className="field-input">
                              <input id={`name-${ev.key}`} type="text" className="event-name"
                                placeholder="e.g. DBMS internal exam"
                                value={ev.name}
                                onChange={(e) => updateEvent(ev.key, { name: e.target.value })} />
                            </div>
                          </div>
                        </div>
                        <div className="event-row">
                          <div className="field date-field">
                            <DateTrigger labelId={`date-${ev.key}`} pickerId={ev.key} label="Date" value={ev.date}
                              onOpen={openPicker} />
                          </div>
                          <div className="field time-field">
                            <TimeTrigger id={`time-${ev.key}`} label="Time" value={ev.time}
                              onOpen={openPicker} />
                          </div>
                        </div>
                        <div className="field">
                          <span className="field-label">Type</span>
                          <div className="chips">
                            {parseOptions('Exam|Assignment|Project submission|Presentation|Meeting|Personal event|Travel|Other').map((opt) => (
                              <button key={opt} type="button"
                                className={`chip${ev.type.includes(opt) ? ' active' : ''}`}
                                onClick={() => updateEvent(ev.key, {
                                  type: ev.type.includes(opt) ? [] : [opt],
                                })}>
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="field">
                          <span className="field-label">Importance</span>
                          <div className="chips">
                            {['High', 'Medium', 'Low'].map((opt) => (
                              <button key={opt} type="button"
                                className={`chip${ev.imp.includes(opt) ? ' active' : ''}`}
                                onClick={() => updateEvent(ev.key, {
                                  imp: ev.imp.includes(opt) ? [] : [opt],
                                })}>
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button type="button" className="add-event-btn" hidden={events.length >= MAX_EVENTS}
                    onClick={addEvent}>+ Add another event</button>
                </section>
              )}

              {step === 8 && (
                <section className="step active" style={{ '--accent': stepAccents[8] }}>
                  <div className="step-accent"></div>
                  <h1 className="auth-title">{stepTitles[8]}</h1>
                  <p className="auth-sub">{stepSubs[8]}</p>
                  <div className="field-group">
                    <div className="field">
                      <span className="field-label">How much control would you like Due to have?</span>
                      <div className="slider-wrap">
                        <input type="range" min="0" max="100" value={control}
                          aria-label="Level of control for Due"
                          onChange={(e) => setControl(e.target.value)} />
                        <div className="slider-ends">
                          <span>I prefer to plan myself</span>
                          <span>Due handles more of my planning</span>
                        </div>
                      </div>
                    </div>
                    <div className="field">
                      <span className="field-label">If something can’t be completed as scheduled, what should Due do?</span>
                      <ChipGroup name="fallback" mode="single"
                        options="Ask me what happened|Suggest another time|Find the next suitable slot automatically|Give me a few alternatives|Let me decide"
                        selected={chipVals('fallback')} onToggle={toggleChip} />
                    </div>
                    <div className="field">
                      <span className="field-label">How would you like reminders?</span>
                      <ChipGroup name="reminders" mode="single"
                        options="Gentle reminders|Reminder + reason|Only important reminders|Multiple reminders|I'll decide later"
                        selected={chipVals('reminders')} onToggle={toggleChip} />
                    </div>
                  </div>
                </section>
              )}

              {step === 9 && (
                <section className="step active" style={{ '--accent': stepAccents[9] }}>
                  <div className="step-accent"></div>
                  <h1 className="auth-title">{stepTitles[9]}</h1>
                  <p className="auth-sub">{stepSubs[9]}</p>
                  <div className="summary">
                    {summaryRows.map(([label, value], i) => (
                      <div className="summary-row" key={i}>
                        <span className="s-label">{label}</span>
                        <span className="s-value">{value}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <div className="wizard-nav">
              <button type="button" className="btn btn-back" hidden={step === 1} onClick={goBack}>Back</button>
              <button type="button" className="btn btn-primary" onClick={goNext}>
                {step === TOTAL_STEPS ? 'Create Account' : 'Continue'}
              </button>
            </div>
            <p className={`form-note${note ? ' show' : ''}`} role="status" aria-live="polite">
              {note ? note : '\u00A0'}
            </p>

            <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>

          </div>
        </main>

        <SiteFooter />
      </div>

      {picker?.kind === 'time' && (
        <TimePickerPanel
          open
          style={{ top: picker.top, left: picker.left }}
          panelRef={pickerRef}
          value={picker.id.startsWith('time-')
            ? events.find((ev) => ev.key === picker.id.slice(5))?.time
            : times[picker.id]}
          onSelect={(v) => {
            if (picker.id.startsWith('time-')) {
              updateEvent(picker.id.slice(5), { time: v })
            } else {
              setTime(picker.id, v)
            }
            closePicker()
          }}
        />
      )}
      {picker?.kind === 'date' && (
        <DatePickerPanel
          open
          style={{ top: picker.top, left: picker.left }}
          panelRef={pickerRef}
          value={events.find((ev) => ev.key === picker.id)?.date || ''}
          view={dateView}
          onViewChange={setDateView}
          onSelect={(v) => {
            updateEvent(picker.id, { date: v })
            closePicker()
          }}
        />
      )}
    </div>
  )
}
