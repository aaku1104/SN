import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import SiteFooter from '../components/SiteFooter'
import { useCursorGlow } from '../hooks'

function replyFor(text) {
  const t = text.toLowerCase()
  if (t.includes('reschedule') || t.includes('move')) {
    return 'Done — I’ve moved it and adjusted the rest of your day around it.'
  }
  if (t.includes('cancel') || t.includes('skip') || t.includes('remove')) {
    return 'Cancelled — I’ve freed up that time and rebalanced your schedule.'
  }
  if (t.includes('meeting') || t.includes('class') || t.includes('call')) {
    return 'Noted — I’ll block that time and remind you ten minutes before.'
  }
  if (t.includes('wake') || t.includes('morning') || t.includes('sleep')) {
    return 'Got it — I’ll factor that into how I plan your mornings from now on.'
  }
  if (t.includes('add') || t.includes('remind') || t.includes('event')) {
    return 'Added to your schedule — I’ll remind you as it gets closer.'
  }
  return 'Got it. I’ve updated your schedule to reflect that.'
}

export default function NovaPage() {
  const glowRef = useRef(null)
  useCursorGlow(glowRef, '42%')

  const [stage, setStage] = useState('idle') // idle | listening | thinking
  const [dueState, setDueState] = useState('Tap to speak with Due')
  const [micLabel, setMicLabel] = useState('Tap to speak')
  const [transcript, setTranscript] = useState(null) // {you, due}
  const [panelVisible, setPanelVisible] = useState(false)
  const [showFallback, setShowFallback] = useState(false)
  const [fallbackText, setFallbackText] = useState('')
  const [speechSupported, setSpeechSupported] = useState(true)

  const recognitionRef = useRef(null)
  const listeningRef = useRef(false)
  const finalTranscriptRef = useRef('')
  const thinkTimerRef = useRef(null)

  function showResponse(heardText) {
    if (!heardText || !heardText.trim()) {
      setDueState('Tap to speak with Due')
      return
    }
    setTranscript({ you: heardText, due: replyFor(heardText) })
    requestAnimationFrame(() => setPanelVisible(true))
    setDueState('Here’s what I did')
  }

  function thinkThenRespond(heardText) {
    setStage('thinking')
    setDueState('Due is thinking…')
    setMicLabel('Tap to speak')
    thinkTimerRef.current = setTimeout(() => {
      setStage('idle')
      showResponse(heardText)
    }, 700)
  }

  function resetToIdle(message) {
    listeningRef.current = false
    setStage('idle')
    setDueState(message || 'Tap to speak with Due')
    setMicLabel('Tap to speak')
  }

  // speech recognition setup
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setSpeechSupported(false)
      setMicLabel('Voice isn’t supported in this browser')
      setShowFallback(true)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = 'en-US'
    recognitionRef.current = recognition

    recognition.onresult = (e) => {
      let interim = ''
      let finalT = ''
      for (let i = 0; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalT += e.results[i][0].transcript
        else interim += e.results[i][0].transcript
      }
      finalTranscriptRef.current = finalT
      const shown = (finalT + ' ' + interim).trim()
      setDueState(shown ? '“' + shown + '”' : 'Listening…')
    }
    recognition.onend = () => {
      listeningRef.current = false
      if (finalTranscriptRef.current.trim()) {
        thinkThenRespond(finalTranscriptRef.current.trim())
      } else {
        resetToIdle()
      }
    }
    recognition.onerror = () => {
      listeningRef.current = false
      setStage('idle')
      setDueState('I didn’t catch that — try again?')
      setMicLabel('Tap to speak')
    }

    return () => {
      try { recognition.stop() } catch (_) { /* noop */ }
      if (thinkTimerRef.current) clearTimeout(thinkTimerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleMicClick() {
    const recognition = recognitionRef.current
    if (!recognition) {
      // fallback: focus the typed input
      document.getElementById('fallback-input')?.focus()
      return
    }
    if (listeningRef.current) {
      recognition.stop()
      return
    }
    setPanelVisible(false)
    setTranscript(null)
    finalTranscriptRef.current = ''
    listeningRef.current = true
    setStage('listening')
    setDueState('Listening…')
    setMicLabel('Tap to stop')
    try {
      recognition.start()
    } catch (_) {
      listeningRef.current = false
      setStage('idle')
      setDueState('Tap to speak with Due')
    }
  }

  function handleFallbackSubmit(e) {
    e.preventDefault()
    const val = fallbackText.trim()
    if (!val) return
    setFallbackText('')
    setPanelVisible(false)
    setTranscript(null)
    thinkThenRespond(val)
  }

  const orbClass = `orb-wrap${stage === 'listening' ? ' is-listening' : ''}${stage === 'thinking' ? ' is-thinking' : ''}`

  return (
    <div className="pg-nova">
      <div className="blob-field" aria-hidden="true">
        <div className="blob-shape blob-a"></div>
        <div className="blob-shape blob-b"></div>
      </div>
      <div className="page-glow" ref={glowRef}></div>

      <div className="page">
        <nav id="nav">
          <Link className="brand" to="/">ScheduNova</Link>
          <Link className="back-link" to="/dashboard">Back to Dashboard</Link>
        </nav>

        <main className="due-stage">
          <div className={orbClass}>
            <div className="orb-halo">
              <span className="orb-fringe fr-a"></span>
              <span className="orb-fringe fr-b"></span>
            </div>
            <div className="orb">
              <div className="orb-glass"></div>
              <div className="orb-ring"></div>
              <div className="orb-grain"></div>
            </div>
          </div>

          <p className="due-state">{dueState}</p>

          <div className="mic-wrap">
            <button
              type="button"
              className={`mic-btn${stage === 'listening' ? ' is-listening' : ''}`}
              aria-label="Tap to speak with Due"
              aria-pressed={stage === 'listening'}
              onClick={handleMicClick}
            >
              <span className="mic-ring" aria-hidden="true"></span>
              <span className="mic-ring r2" aria-hidden="true"></span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="9" y="3" width="6" height="11" rx="3"></rect>
                <path d="M5 11a7 7 0 0 0 14 0"></path>
                <path d="M12 18v3.2"></path>
                <path d="M8.4 21.2h7.2"></path>
              </svg>
            </button>
            <span className="mic-label">{micLabel}</span>
          </div>

          {speechSupported && (
            <p className="fallback-link" hidden={!panelVisible && !transcript}
              onClick={() => setShowFallback(true)}>
              Or type your request instead
            </p>
          )}
          {(showFallback || !speechSupported) && (
            <form className="fallback-form" onSubmit={handleFallbackSubmit}>
              <input
                type="text"
                className="fallback-input"
                id="fallback-input"
                placeholder="e.g. Move tomorrow’s meeting to 5 PM"
                autoComplete="off"
                value={fallbackText}
                onChange={(e) => setFallbackText(e.target.value)}
              />
              <button type="submit" className="fallback-send">Send</button>
            </form>
          )}

          <div className={`transcript-panel glass${panelVisible ? ' show' : ''}`} hidden={!transcript}>
            {transcript && (
              <>
                <p className="transcript-you">You said: “<strong>{transcript.you}</strong>”</p>
                <p className="transcript-nova">
                  <span className="dot" aria-hidden="true"></span>
                  <span>{transcript.due}</span>
                </p>
              </>
            )}
          </div>
        </main>

        <SiteFooter />
      </div>
    </div>
  )
}
