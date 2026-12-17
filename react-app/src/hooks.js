import { useEffect, useState } from 'react'

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  useEffect(() => {
    if (!window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.addEventListener('change', onChange)
  }, [])
  return reduced
}

// Tracks the cursor and exposes it as --mx/--my percentages on the element,
// driving the ambient radial glow used on most pages.
export function useCursorGlow(ref, myDefault = '38%') {
  const reduced = usePrefersReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el || reduced) return
    el.style.setProperty('--my', myDefault)
    const onMove = (e) => {
      const mx = (e.clientX / window.innerWidth * 100).toFixed(1) + '%'
      const my = (e.clientY / window.innerHeight * 100).toFixed(1) + '%'
      el.style.setProperty('--mx', mx)
      el.style.setProperty('--my', my)
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [ref, reduced, myDefault])
}

// Adds .in-view to elements matching `selector` inside root as they scroll in.
export function useReveal(rootRef, selector = '.reveal, .card-reveal', threshold = 0.2) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const els = root.querySelectorAll(selector)
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in-view'))
      return
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('in-view')
      })
    }, { threshold, rootMargin: '0px 0px -8% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [rootRef, selector, threshold])
}
