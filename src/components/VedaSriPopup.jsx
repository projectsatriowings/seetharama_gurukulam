import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Clock, MapPin, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

/**
 * VedaSriPopup — Home page announcement popup for Veda Sri Part-Time Veda Classes
 * - Shows once per session (sessionStorage key)
 * - Auto-closes after 5 seconds with countdown ring
 * - Close icon (✕) to dismiss immediately
 * - CTA button → /parayanam-pooja#veda-sri-enquiry
 */
export default function VedaSriPopup() {
  const [visible, setVisible] = useState(false)
  const [countdown, setCountdown] = useState(5)

  useEffect(() => {
    // Only run on client; check if already shown this session
    if (typeof window === 'undefined') return
    const alreadyShown = sessionStorage.getItem('vedaSriPopupShown')
    if (alreadyShown) return

    // Show after 1.5 s delay
    const showTimer = setTimeout(() => {
      setVisible(true)
      sessionStorage.setItem('vedaSriPopupShown', '1')
    }, 1500)

    return () => clearTimeout(showTimer)
  }, [])

  useEffect(() => {
    if (!visible) return

    // Countdown timer 5 → 0
    if (countdown <= 0) {
      setVisible(false)
      return
    }
    const tick = setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => clearTimeout(tick)
  }, [visible, countdown])

  const close = () => setVisible(false)

  // SVG countdown ring
  const radius = 14
  const circumference = 2 * Math.PI * radius
  const progress = circumference - (countdown / 5) * circumference

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Backdrop */}
          <motion.div
            key="vedaSriBackdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[9990] bg-black/55 backdrop-blur-[2px]"
            onClick={close}
            aria-hidden="true"
          />

          {/* Popup panel */}
          <motion.div
            key="vedaSriPopup"
            role="dialog"
            aria-modal="true"
            aria-label="Veda Sri Part-Time Veda Classes Announcement"
            initial={{ opacity: 0, scale: 0.88, y: 32 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="relative w-full max-w-md pointer-events-auto rounded-3xl overflow-hidden shadow-2xl">
              {/* Gold top border bar */}
              <div className="h-1.5 bg-gradient-to-r from-saffron via-gold to-saffron" />

              {/* Header band — Maroon */}
              <div className="bg-gradient-to-br from-[#6B2229] to-[#5C1D24] px-6 py-5 text-center relative">
                {/* Close button top-right */}
                <button
                  onClick={close}
                  aria-label="Close announcement"
                  className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20 hover:text-white transition-colors"
                >
                  <X size={16} strokeWidth={2.5} />
                </button>

                {/* Countdown ring top-left */}
                <div
                  className="absolute top-3 left-3 flex h-8 w-8 items-center justify-center"
                  aria-label={`Closes in ${countdown} seconds`}
                  title={`Auto-closes in ${countdown}s`}
                >
                  <svg width="32" height="32" viewBox="0 0 32 32" className="-rotate-90">
                    <circle cx="16" cy="16" r={radius} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="2.5" />
                    <circle
                      cx="16"
                      cy="16"
                      r={radius}
                      fill="none"
                      stroke="#D4AF37"
                      strokeWidth="2.5"
                      strokeDasharray={circumference}
                      strokeDashoffset={progress}
                      strokeLinecap="round"
                      style={{ transition: 'stroke-dashoffset 1s linear' }}
                    />
                  </svg>
                  <span className="absolute text-[9px] font-bold text-white/80 leading-none rotate-90">
                    {countdown}
                  </span>
                </div>

                {/* Badge */}
                <span className="inline-block rounded-full border border-gold/40 bg-white/10 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-gold mb-3">
                  New Announcement
                </span>

                <h2 className="font-serif text-xl font-bold text-white leading-tight">
                  Veda Sri<br />
                  <span className="text-gold">Part-Time Veda Classes</span>
                </h2>
                <p className="mt-2 text-xs text-white/70 leading-relaxed">
                  Weekend Veda learning under revered Ganapatigals
                </p>
              </div>

              {/* Body — Cream */}
              <div className="bg-[#FAF5EC] px-6 py-5">
                {/* Schedule highlight */}
                <div className="mb-4 grid grid-cols-2 gap-3">
                  <div className="flex flex-col items-center rounded-xl border border-gold/30 bg-white p-3 text-center shadow-sm">
                    <Clock size={16} className="mb-1 text-saffron-deep" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-maroon">Morning Batch 1</span>
                    <span className="mt-1 text-lg font-bold text-maroon">7:00 AM</span>
                    <span className="text-[10px] text-ink-soft">Sat &amp; Sun</span>
                  </div>
                  <div className="flex flex-col items-center rounded-xl border border-gold/30 bg-white p-3 text-center shadow-sm">
                    <Clock size={16} className="mb-1 text-saffron-deep" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-maroon">Morning Batch 2</span>
                    <span className="mt-1 text-lg font-bold text-maroon">9:00 AM</span>
                    <span className="text-[10px] text-ink-soft">Sat &amp; Sun</span>
                  </div>
                </div>

                {/* What's covered */}
                <ul className="mb-4 space-y-1.5 text-xs text-ink leading-relaxed">
                  {[
                    'Krishna Yajur Veda Adhyayanam',
                    'Sri Vishnu Sahasranamam & Sacred Stotras',
                    'Lalitha Sahasranamam & Devi Stotras',
                    'Daily Nitya Slogas for all ages',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-0.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-saffron-deep" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Location */}
                <div className="mb-5 flex items-center gap-2 rounded-lg border border-gold/20 bg-white/70 px-3 py-2 text-xs text-ink-soft">
                  <MapPin size={13} className="shrink-0 text-saffron-deep" />
                  <span>Veda Bhavan, No. 486 (Old No. 176), T.T.K. Road, Alwarpet, Chennai</span>
                </div>

                {/* CTA Button */}
                <Link
                  to="/parayanam-pooja#veda-sri-enquiry"
                  onClick={close}
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-maroon via-maroon to-[#8B2525] py-3.5 px-5 font-semibold text-white shadow-md transition-all duration-200 hover:from-saffron-deep hover:via-saffron hover:to-saffron-deep hover:shadow-lg text-sm"
                >
                  Enquire Now — Reserve Your Spot
                  <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" />
                </Link>

                <p className="mt-3 text-center text-[10px] text-ink-muted">
                  Open to children, youth &amp; adults · Limited seats available
                </p>
              </div>

              {/* Gold bottom border */}
              <div className="h-1 bg-gradient-to-r from-gold via-saffron to-gold" />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
