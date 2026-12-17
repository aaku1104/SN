import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import SiteFooter from '../components/SiteFooter'
import { usePrefersReducedMotion, useReveal } from '../hooks'

const CARDS = [
  {
    num: '01',
    title: 'Understands You',
    kicker: 'Learns your lifestyle before making decisions.',
    body: 'Instead of creating generic schedules, Due- your Scheduling friend; first understands your daily routine, working hours, priorities, habits, deadlines and personal goals to build a schedule that actually fits your life.',
    accent: 'var(--lavender)', accentSoft: 'var(--lavender-soft)', zIndex: 1,
  },
  {
    num: '02',
    title: 'Plans Your Day',
    kicker: 'Every day starts with clarity.',
    body: 'Due intelligently prepares your daily schedule by organizing meetings, classes, study sessions, workouts and personal commitments into an optimized timeline.',
    accent: 'var(--orange)', accentSoft: 'var(--orange-soft)', zIndex: 2,
  },
  {
    num: '03',
    title: 'Adapts to Change',
    kicker: 'Life changes. Your schedule should too.',
    body: 'When plans change unexpectedly, Due instantly reorganizes your day, resolving conflicts and suggesting the best possible alternatives without requiring you to manually rebuild your schedule.',
    accent: 'var(--pink)', accentSoft: 'var(--pink-soft)', zIndex: 3,
  },
  {
    num: '04',
    title: 'Keeps You Ahead',
    kicker: 'Never miss what matters.',
    body: 'From exams and project deadlines to meetings and appointments, Nova proactively reminds you at the right moment instead of overwhelming you with constant notifications.',
    accent: 'var(--yellow)', accentSoft: 'var(--yellow-soft)', zIndex: 4,
  },
  {
    num: '05',
    title: 'Speaks Naturally',
    kicker: 'Just talk to Due. No complicated menus.',
    body: 'Simply press the voice button and tell Due what changed. Due understands, updates your schedule and explains the new plan back to you.',
    accent: 'var(--lavender)', accentSoft: 'var(--lavender-soft)', zIndex: 5,
    voice: '“Move tomorrow’s meeting to 5 PM.”',
  },
  {
    num: '06',
    title: 'Grows With You',
    kicker: 'The more you use Due, the smarter it becomes.',
    body: 'Over time Due learns your routines, preferences and work patterns to make increasingly personalized recommendations and better scheduling decisions.',
    accent: 'var(--orange)', accentSoft: 'var(--orange-soft)', zIndex: 6,
  },
]

function smoothstep(e0, e1, x) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}

export default function HomePage() {
  const rootRef = useRef(null)
  const reduced = usePrefersReducedMotion()
  useReveal(rootRef)

  useEffect(() => {
    const root = rootRef.current
    const wrapper = root.querySelector('#wrapper')
    const spacer = root.querySelector('#scroll-spacer')
    const whatWeDoEl = root.querySelector('#what-we-do')
    const sceneBlobA = root.querySelector('.scene-blob-a')
    const sceneBlobB = root.querySelector('.scene-blob-b')
    const heroBlobEl = root.querySelector('.blob-hero')
    const sectionBlobEl = root.querySelector('.blob-section')
    const sectionBlobWrap = root.querySelector('.blob-parallax-pin')
    const hero = root.querySelector('#hero')
    if (!wrapper || !spacer || !whatWeDoEl) return

    const blobs = Array.from(root.querySelectorAll('.blob-parallax'))
    const cards = Array.from(root.querySelectorAll('.card'))

    let current = window.scrollY || 0
    let target = current
    let whatWeDoTop = 0
    let raf = 0

    function setSpacerHeight() {
      spacer.style.height = wrapper.scrollHeight + 'px'
      whatWeDoTop = whatWeDoEl.offsetTop
    }
    setSpacerHeight()
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(setSpacerHeight)
      ro.observe(wrapper)
    } else {
      window.addEventListener('load', setSpacerHeight)
      window.addEventListener('resize', setSpacerHeight)
    }

    function updateSceneTransition() {
      if (!sceneBlobA || !sceneBlobB || !heroBlobEl || !sectionBlobEl) return
      const vh = window.innerHeight
      const zoneStart = whatWeDoTop - vh * 0.95
      const zoneEnd = whatWeDoTop + vh * 0.25
      const pRaw = zoneEnd > zoneStart ? (current - zoneStart) / (zoneEnd - zoneStart) : 0
      const p = Math.max(0, Math.min(1, pRaw))

      const sectionEnd = whatWeDoTop + whatWeDoEl.offsetHeight
      const exitFade = 1 - smoothstep(sectionEnd - vh * 0.6, sectionEnd - vh * 0.15, current)

      heroBlobEl.style.opacity = (0.55 * (1 - smoothstep(0, 0.16, p))).toFixed(3)
      sectionBlobEl.style.opacity = (0.7 * smoothstep(0.84, 1, p) * exitFade).toFixed(3)

      const envelope = Math.min(smoothstep(0, 0.06, p), 1 - smoothstep(0.94, 1, p))
      if (envelope <= 0.002) {
        sceneBlobA.style.opacity = 0
        sceneBlobB.style.opacity = 0
        return
      }

      const heroRect = heroBlobEl.getBoundingClientRect()
      const sectionRect = sectionBlobEl.getBoundingClientRect()
      const heroCx = heroRect.left + heroRect.width / 2
      const heroCy = heroRect.top + heroRect.height / 2
      const secCx = sectionRect.left + sectionRect.width / 2
      const secCy = sectionRect.top + sectionRect.height / 2
      const heroSize = (heroRect.width + heroRect.height) / 2
      const secSize = (sectionRect.width + sectionRect.height) / 2

      const travel = smoothstep(0, 1, p)
      const cx = heroCx + (secCx - heroCx) * travel
      const cy = heroCy + (secCy - heroCy) * travel
      const baseSize = heroSize + (secSize - heroSize) * travel
      const pulse = Math.sin(p * Math.PI) * 0.2
      const size = baseSize * (1 + pulse)
      const tilt = Math.sin(p * Math.PI) * 14
      const rotate = -5 + travel * 14

      const transformStr =
        'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px) translate(-50%,-50%) ' +
        'perspective(1000px) rotateX(' + tilt.toFixed(2) + 'deg) rotate(' + rotate.toFixed(2) + 'deg)'

      const aOpacity = envelope * (1 - smoothstep(0.4, 0.62, p))
      const bOpacity = envelope * smoothstep(0.4, 0.62, p)

      ;[sceneBlobA, sceneBlobB].forEach((el) => {
        el.style.width = size.toFixed(1) + 'px'
        el.style.height = size.toFixed(1) + 'px'
        el.style.transform = transformStr
      })
      sceneBlobA.style.opacity = aOpacity.toFixed(3)
      sceneBlobB.style.opacity = bOpacity.toFixed(3)
    }

    function updateStack() {
      for (let i = 0; i < cards.length - 1; i++) {
        const card = cards[i]
        const next = cards[i + 1]
        const cardRect = card.getBoundingClientRect()
        const nextRect = next.getBoundingClientRect()
        const range = window.innerHeight * 0.55
        let raw = 1 - (nextRect.top - cardRect.top) / range
        raw = Math.min(1, Math.max(0, raw))
        const inner = card.querySelector('.card-inner')
        inner.style.transform =
          'perspective(1400px) scale(' + (1 - raw * 0.07).toFixed(3) + ')' +
          ' translateY(' + (raw * -14).toFixed(2) + 'px)' +
          ' rotateX(' + (raw * 3).toFixed(2) + 'deg)'
        inner.style.filter = 'brightness(' + (1 - raw * 0.1).toFixed(3) + ')'
      }
      const last = cards[cards.length - 1]
      if (last) {
        const li = last.querySelector('.card-inner')
        li.style.transform = 'perspective(1400px) scale(1) translateY(0) rotateX(0deg)'
      }
    }

    function frame() {
      target = window.scrollY || window.pageYOffset || 0
      current += (target - current) * (reduced ? 1 : 0.09)
      if (Math.abs(target - current) < 0.05) current = target

      if (!reduced) {
        wrapper.style.transform = 'translateY(' + (-current).toFixed(2) + 'px)'
      } else {
        wrapper.style.transform = 'none'
      }

      blobs.forEach((b) => {
        const speed = parseFloat(b.getAttribute('data-speed')) || 0.1
        b.style.transform = 'translateY(' + (current * speed).toFixed(2) + 'px)'
      })

      if (sectionBlobWrap) {
        const releaseRange = Math.max(0, whatWeDoEl.offsetHeight - window.innerHeight * 0.2)
        const pinOffset = Math.max(0, Math.min(releaseRange, current - whatWeDoTop))
        sectionBlobWrap.style.transform = 'translateY(' + pinOffset.toFixed(2) + 'px)'
      }

      updateStack()
      if (!reduced) updateSceneTransition()

      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    // nav smooth scroll
    const onNavClick = (e) => {
      const a = e.target.closest('[data-scroll]')
      if (!a) return
      e.preventDefault()
      const id = a.getAttribute('href').slice(1)
      const el = document.getElementById(id)
      if (!el) return
      const elTop = el.getBoundingClientRect().top + (window.scrollY || 0)
      window.scrollTo({ top: elTop, behavior: reduced ? 'auto' : 'auto' })
    }
    root.addEventListener('click', onNavClick)

    // hero cursor glow
    const onHeroMove = (e) => {
      if (reduced || !hero) return
      const r = hero.getBoundingClientRect()
      const mx = ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'
      const my = ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'
      hero.style.setProperty('--mx', mx)
      hero.style.setProperty('--my', my)
    }
    if (hero) hero.addEventListener('mousemove', onHeroMove)

    return () => {
      cancelAnimationFrame(raf)
      root.removeEventListener('click', onNavClick)
      if (hero) hero.removeEventListener('mousemove', onHeroMove)
    }
  }, [reduced])

  return (
    <div className="pg-home" ref={rootRef}>
      <div id="scene-transition" aria-hidden="true">
        <div className="scene-blob scene-blob-a"></div>
        <div className="scene-blob scene-blob-b"></div>
      </div>

      <div id="wrapper">
        <nav id="nav">
          <Link className="nav-logo" to="/">ScheduNova</Link>
          <div className="nav-links">
            <Link to="/signup" className="nav-cta">Get Started</Link>
          </div>
        </nav>

        <header className="hero" id="hero">
          <div className="blob-parallax" data-speed="0.18"><div className="blob-shape blob-hero"></div></div>
          <div className="hero-glow"></div>
          <div className="hero-inner">
            <h1 className="wordmark">ScheduNova</h1>
            <p className="tagline">Plan less. Live more.</p>
          </div>
          <div className="scroll-cue"><span></span></div>
        </header>

        <section className="what-we-do" id="what-we-do">
          <div className="blob-parallax-pin"><div className="blob-shape blob-section"></div></div>

          <div className="section-head reveal">
            <h2 className="section-title">What We "Due"</h2>
            <p className="section-sub">Six quiet capabilities working underneath every day you plan.</p>
          </div>

          <div className="stack">
            {CARDS.map((c) => (
              <article
                className="card"
                key={c.num}
                style={{ zIndex: c.zIndex, '--accent': c.accent, '--accent-soft': c.accentSoft }}
              >
                <div className="card-reveal">
                  <div className="card-inner glass">
                    <div className="card-top">
                      <span className="card-num">{c.num}</span>
                    </div>
                    <h3 className="card-title">{c.title}</h3>
                    <p className="card-kicker">{c.kicker}</p>
                    <p className="card-body">{c.body}</p>
                    {c.voice && (
                      <div className="voice-chip"><span className="voice-dot"></span>{c.voice}</div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="get-started" id="get-started">
          <div className="reveal">
            <h2 className="section-title">Get Started</h2>
            <p className="cta-sub">Bring your calendar, your classes and your chaos. Due takes it from here.</p>
            <div className="cta-row">
              <Link className="btn btn-primary" to="/login">Login</Link>
              <Link className="btn btn-ghost" to="/signup">Signup</Link>
            </div>
          </div>
        </section>

        <SiteFooter />
      </div>
      <div id="scroll-spacer"></div>
    </div>
  )
}
