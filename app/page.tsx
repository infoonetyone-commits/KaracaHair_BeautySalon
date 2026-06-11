'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import {
  Scissors,
  Sparkles,
  Star,
  Phone,
  MapPin,
  Clock,
  ChevronLeft,
  ChevronRight,
  Palette,
  Zap,
  Heart,
  Leaf,
  Menu,
  X,
} from 'lucide-react'

function InstagramIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  )
}

// ─── Design tokens ─────────────────────────────────────────────────────────
const G = '#D4698A'       // deep rose
const GL = '#F2B4C8'      // blush
const GD = '#A84E6B'      // deep rose dark
const DARK = '#1C0812'    // deep rose-black
const DARK2 = '#2A1020'   // rich rose-plum
const CREAM = '#FDF0F4'   // rose-tinted cream

// ─── Before/After Slider ──────────────────────────────────────────────────

interface BASliderProps {
  beforeSrc: string
  afterSrc: string
  label?: string
}

function BASlider({ beforeSrc, afterSrc, label }: BASliderProps) {
  const [pos, setPos] = useState(50)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return

    const pct = (clientX: number) => {
      const r = wrap.getBoundingClientRect()
      return Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100))
    }

    const onDown = (e: PointerEvent) => {
      e.preventDefault()
      wrap.setPointerCapture(e.pointerId)
      setPos(pct(e.clientX))
    }
    const onMove = (e: PointerEvent) => {
      if (!wrap.hasPointerCapture(e.pointerId)) return
      setPos(pct(e.clientX))
    }

    wrap.addEventListener('pointerdown', onDown)
    wrap.addEventListener('pointermove', onMove)
    return () => {
      wrap.removeEventListener('pointerdown', onDown)
      wrap.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <div className="space-y-3">
      <div
        ref={wrapRef}
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '1 / 1',
          overflow: 'hidden',
          borderRadius: 16,
          cursor: 'ew-resize',
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          WebkitTouchCallout: 'none',
        } as React.CSSProperties}
      >
        <img src={afterSrc} alt="After" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block', pointerEvents: 'none' }} />

        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img src={beforeSrc} alt="Before" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', pointerEvents: 'none' }} />
        </div>

        <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${pos}%`, width: 2, background: GL, transform: 'translateX(-1px)', pointerEvents: 'none', zIndex: 10 }} />

        <div style={{ position: 'absolute', top: '50%', left: `${pos}%`, transform: 'translate(-50%,-50%)', width: 48, height: 48, borderRadius: '50%', background: G, border: '3px solid #fff', boxShadow: `0 4px 20px rgba(0,0,0,0.5)`, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 20 }}>
          <ChevronLeft style={{ width: 14, height: 14, color: DARK }} />
          <ChevronRight style={{ width: 14, height: 14, color: DARK }} />
        </div>

        <span style={{ position: 'absolute', top: 12, left: 12, zIndex: 10, pointerEvents: 'none', fontSize: 10, fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase', padding: '4px 8px', borderRadius: 6, background: 'rgba(0,0,0,0.65)', color: '#fff' }}>Before</span>
        <span style={{ position: 'absolute', top: 12, right: 12, zIndex: 10, pointerEvents: 'none', fontSize: 10, fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase', padding: '4px 8px', borderRadius: 6, background: 'rgba(0,0,0,0.65)', color: '#fff' }}>After</span>

        {pos === 50 && (
          <div style={{ position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 10, pointerEvents: 'none', display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 999, background: `${G}22`, border: `1px solid ${G}44`, whiteSpace: 'nowrap' }}>
            <ChevronLeft style={{ width: 12, height: 12, color: G, flexShrink: 0 }} />
            <span style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: G }}>Drag to reveal</span>
            <ChevronRight style={{ width: 12, height: 12, color: G, flexShrink: 0 }} />
          </div>
        )}
      </div>
      {label && <p style={{ textAlign: 'center', fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: `${CREAM}55`, marginTop: 12 }}>{label}</p>}
    </div>
  )
}

// ─── Scroll-reveal wrapper ────────────────────────────────────────────────

function Reveal({
  children,
  delay = 0,
  className,
  style,
}: {
  children: React.ReactNode
  delay?: number
  className?: string
  style?: React.CSSProperties
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setMounted(true)
    const el = ref.current
    if (!el) return

    const show = () => setVisible(true)
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { show(); observer.disconnect() } },
      { threshold: 0.05, rootMargin: '0px' },
    )
    observer.observe(el)
    // Fallback: always visible after 1.5 s regardless
    const t = setTimeout(show, 1500)
    return () => { observer.disconnect(); clearTimeout(t) }
  }, [])

  return (
    <div
      ref={ref}
      className={className}
      style={{
        ...style,
        opacity: !mounted || visible ? 1 : 0,
        transform: !mounted || visible ? 'none' : 'translateY(36px)',
        transition: visible
          ? `opacity 0.72s cubic-bezier(0.22,1,0.36,1) ${delay}s, transform 0.72s cubic-bezier(0.22,1,0.36,1) ${delay}s`
          : 'none',
      }}
    >
      {children}
    </div>
  )
}

// ─── Floating particles (client-only) ─────────────────────────────────────

function Particles() {
  const particles = useRef(
    Array.from({ length: 22 }, (_, i) => ({
      id: i,
      x: (i * 47 + 13) % 100,
      size: (i % 3) + 1.5,
      dur: 5 + (i % 6),
      delay: (i * 0.4) % 8,
      opacity: 0.15 + (i % 5) * 0.1,
    })),
  )

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.current.map(p => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            width: p.size,
            height: p.size,
            background: G,
            left: `${p.x}%`,
            bottom: -8,
            opacity: 0,
          }}
          animate={{
            y: [0, -(380 + p.id * 15)],
            opacity: [0, p.opacity, p.opacity * 0.5, 0],
            x: [0, (p.id % 2 === 0 ? 1 : -1) * (20 + p.id % 30)],
          }}
          transition={{
            duration: p.dur,
            repeat: Infinity,
            delay: p.delay,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  )
}

// ─── Word-by-word vertical cut reveal (from 21st.dev inspiration) ─────────

function WordReveal({ text, delay = 0, className = '' }: { text: string; delay?: number; className?: string }) {
  const words = text.split(' ')
  return (
    <span className={`inline-flex flex-wrap justify-center gap-x-[0.28em] ${className}`}>
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden leading-[1.05]">
          <motion.span
            className="inline-block"
            initial={false}
            animate={{ y: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 22, delay: delay + i * 0.1 }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

// ─── Data ─────────────────────────────────────────────────────────────────

const services = [
  {
    Icon: Palette,
    name: 'Colour Specialist',
    desc: 'From balayage to full colour transformations — rich, dimensional hues perfectly matched to your skin tone.',
  },
  {
    Icon: Scissors,
    name: 'Cutting & Styling',
    desc: 'Precision cuts and blowouts tailored to your face shape, texture, and lifestyle.',
  },
  {
    Icon: Sparkles,
    name: 'Keratin Treatment',
    desc: 'Smooth, frizz-free hair that lasts months. Salon-grade straightening that restores shine and health.',
  },
  {
    Icon: Heart,
    name: 'Bridal Hair & Beauty',
    desc: 'Look and feel your most radiant on your wedding day. Trials and group bookings available.',
  },
  {
    Icon: Zap,
    name: 'Slimming Clinic',
    desc: 'Body-contouring treatments using professional-grade technology for lasting, confidence-boosting results.',
  },
  {
    Icon: Leaf,
    name: 'Hair Transformations',
    desc: 'Total makeovers — new colour, new length, new you. Let Rahmi bring your vision to life.',
  },
]

const reviews = [
  {
    name: 'Sarah M.',
    text: 'Mr Rahmi is a very talented hairdresser and lovely gentleman. You can trust him with your hair absolutely.',
  },
  {
    name: 'Jennifer K.',
    text: 'My daughters and I had the best experience! Rahmi is an amazingly talented hairdresser and stylist. If we were to rate our pampering today it would be 100/10.',
  },
  {
    name: 'Melissa T.',
    text: "Super professional and talented, can't recommend Hamza enough! I finally found my go-to salon.",
  },
]

// ─── Nav links ────────────────────────────────────────────────────────────

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Transformations', href: '#transformations' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Find Us', href: '#contact' },
]

// ─── Page ─────────────────────────────────────────────────────────────────

export default function KaracaPage() {
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  // Content drifts up faster than background → parallax depth
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '32%'])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0])
  // Background blob moves at different speed for depth
  const blob1Y = useTransform(scrollYProgress, [0, 1], ['0%', '55%'])
  const blob2Y = useTransform(scrollYProgress, [0, 1], ['0%', '20%'])
  const blob1Scale = useTransform(scrollYProgress, [0, 1], [1, 1.35])
  // Grid texture shifts slowly
  const gridY = useTransform(scrollYProgress, [0, 1], ['0%', '12%'])

  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div style={{ background: DARK, color: CREAM, fontFamily: 'var(--font-jakarta-var), system-ui, sans-serif', overflowX: 'hidden' }}>
      <style>{`
        @keyframes ka-shimmer { 0%,100%{opacity:.5;transform:scale(1)} 50%{opacity:0;transform:scale(1.12)} }
        @keyframes ka-bounce  { 0%,100%{transform:translateY(0)}        50%{transform:translateY(7px)}        }
        .ka-shimmer { animation: ka-shimmer 2.8s ease-in-out infinite; }
        .ka-bounce  { animation: ka-bounce  2s   ease-in-out infinite; }
      `}</style>

      {/* ════════════════════ NAVBAR ════════════════════ */}
      <motion.nav
        initial={false}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 sm:px-8 py-3"
        style={{
          background: scrolled ? 'rgba(28,8,18,0.95)' : 'rgba(28,8,18,0.65)',
          backdropFilter: 'blur(16px)',
          borderBottom: `1px solid ${scrolled ? `${G}22` : 'transparent'}`,
          transition: 'background 0.4s, border-color 0.4s',
        }}
      >
        {/* Logo + name */}
        <a href="#" className="flex items-center gap-3 group" style={{ textDecoration: 'none' }}>
          <div
            className="rounded-full overflow-hidden flex-shrink-0"
            style={{
              width: 40,
              height: 40,
              border: `1.5px solid ${G}66`,
              boxShadow: `0 0 14px ${G}33`,
            }}
          >
            <Image
              src="/logo.jpeg"
              alt="Karaca logo"
              width={80}
              height={80}
              className="w-full h-full object-cover"
              style={{ objectPosition: 'center 42%', transform: 'scale(1.18)' }}
              priority
            />
          </div>
          <span
            className="text-sm font-semibold tracking-[0.12em] uppercase hidden sm:block"
            style={{ color: G, fontFamily: 'var(--font-playfair-var), Georgia, serif' }}
          >
            Karaca
          </span>
        </a>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map(l => (
            <a
              key={l.href}
              href={l.href}
              className="text-xs tracking-[0.1em] uppercase transition-colors hover:text-[#C9A84C]"
              style={{ color: `${CREAM}88`, textDecoration: 'none' }}
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <a
            href="https://wa.me/61411085973"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold px-5 py-2 rounded-full tracking-[0.1em] uppercase transition-all hover:brightness-110 hover:shadow-lg"
            style={{
              background: G,
              color: DARK,
              boxShadow: `0 0 20px ${G}44`,
              textDecoration: 'none',
            }}
          >
            Book Now
          </a>
          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-1.5 rounded-lg"
            style={{ color: CREAM, background: 'rgba(255,255,255,0.05)' }}
            onClick={() => setMenuOpen(v => !v)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </motion.nav>

      {/* Mobile nav drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="fixed top-[60px] left-0 right-0 z-40 px-5 py-4 flex flex-col gap-4"
            style={{ background: 'rgba(28,8,18,0.98)', borderBottom: `1px solid ${G}22`, backdropFilter: 'blur(16px)' }}
          >
            {NAV_LINKS.map(l => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className="text-sm tracking-[0.1em] uppercase py-2"
                style={{ color: `${CREAM}aa`, textDecoration: 'none', borderBottom: `1px solid ${G}18` }}
              >
                {l.label}
              </a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ════════════════════ HERO ════════════════════ */}
      <div ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden">

        {/* ── Layer 1: deep background ── */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(160deg, #220A18 0%, #1C0812 50%, #280D1C 100%)`,
          }}
        />

        {/* ── Layer 2: animated blush blob (parallax slow) ── */}
        <motion.div
          className="absolute pointer-events-none"
          style={{
            y: blob1Y,
            scale: blob1Scale,
            width: '80vw',
            height: '80vw',
            maxWidth: 700,
            maxHeight: 700,
            top: '-15%',
            left: '-20%',
            background: `radial-gradient(ellipse at center, ${G}22 0%, ${GD}0A 45%, transparent 70%)`,
            borderRadius: '50%',
            filter: 'blur(40px)',
          }}
        />

        {/* ── Layer 3: secondary rose blob (parallax faster) ── */}
        <motion.div
          className="absolute pointer-events-none"
          style={{
            y: blob2Y,
            width: '60vw',
            height: '60vw',
            maxWidth: 500,
            maxHeight: 500,
            bottom: '-10%',
            right: '-15%',
            background: `radial-gradient(ellipse at center, ${GL}18 0%, ${G}08 50%, transparent 70%)`,
            borderRadius: '50%',
            filter: 'blur(50px)',
          }}
        />

        {/* ── Layer 4: grid texture (slow shift) ── */}
        <motion.div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            y: gridY,
            backgroundImage: `linear-gradient(${G} 1px, transparent 1px), linear-gradient(90deg, ${G} 1px, transparent 1px)`,
            backgroundSize: '64px 64px',
          }}
        />

        {/* ── Layer 5: top gradient line ── */}
        <motion.div
          className="absolute top-0 left-0 right-0 h-px"
          initial={false}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          style={{ background: `linear-gradient(90deg, transparent, ${G}88, transparent)`, transformOrigin: 'left' }}
        />

        <Particles />

        {/* ── Hero content (parallax layer) ── */}
        <motion.div
          style={{ y: mounted ? heroY : 0, opacity: mounted ? heroOpacity : 1 }}
          className="relative z-10 text-center px-6 max-w-4xl mx-auto flex flex-col items-center"
        >
          {/* Logo medallion */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 sm:mb-6"
          >
            <div
              className="relative rounded-full overflow-hidden w-[88px] h-[88px] sm:w-[110px] sm:h-[110px]"
              style={{
                border: `2px solid ${G}`,
                boxShadow: `0 0 60px ${G}55, 0 0 120px ${G}22, inset 0 0 20px rgba(0,0,0,0.5)`,
              }}
            >
              <Image
                src="/logo.jpeg"
                alt="Karaca Hair & Beauty Salon"
                width={220}
                height={220}
                className="w-full h-full object-cover"
                style={{ objectPosition: 'center 42%', transform: 'scale(1.18)' }}
                priority
              />
              {/* Pulsing shimmer ring */}
              <div
                className="absolute inset-0 rounded-full ka-shimmer"
                style={{ border: `1.5px solid ${GL}` }}
              />
            </div>
          </motion.div>

          {/* Eyebrow — slides up from clip */}
          <div className="overflow-hidden mb-3 sm:mb-4">
            <motion.p
              initial={false}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="text-[11px] uppercase tracking-[0.35em]"
              style={{ color: G }}
            >
              Coolaroo · Melbourne · Est. 2018
            </motion.p>
          </div>

          {/* Heading — word-by-word vertical reveal */}
          <h1
            className="font-bold mb-3 sm:mb-5 text-center"
            style={{
              fontFamily: 'var(--font-playfair-var), Georgia, serif',
              fontSize: 'clamp(2.6rem, 10vw, 6rem)',
              lineHeight: 1.08,
              letterSpacing: '-0.01em',
            }}
          >
            <WordReveal text="Karaca Hair" delay={0.55} className="text-[#FDF0F4]" />
            <br />
            <span style={{ color: G }}>
              <WordReveal text="& Beauty" delay={0.8} />
            </span>
          </h1>

          {/* Sweeping divider line */}
          <motion.div
            className="mb-4 sm:mb-5"
            style={{ height: 1, background: `linear-gradient(90deg, transparent, ${G}, transparent)` }}
            initial={false}
            animate={{ width: 120, opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.1, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Tagline */}
          <div className="overflow-hidden mb-6 sm:mb-8">
            <motion.p
              initial={false}
              animate={{ y: 0 }}
              transition={{ duration: 0.65, delay: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="font-light"
              style={{
                fontSize: 'clamp(1rem, 3vw, 1.4rem)',
                color: `${CREAM}99`,
                fontStyle: 'italic',
                fontFamily: 'var(--font-playfair-var), Georgia, serif',
              }}
            >
              &ldquo;Where Every Cut Tells a Story&rdquo;
            </motion.p>
          </div>

          {/* CTAs */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 1.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col sm:flex-row gap-4 items-center"
          >
            <a
              href="https://wa.me/61411085973"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-flex items-center gap-2.5 px-9 py-4 rounded-full font-semibold text-sm tracking-[0.12em] uppercase overflow-hidden transition-all hover:brightness-110"
              style={{
                background: `linear-gradient(135deg, ${G}, ${GD})`,
                color: '#fff',
                boxShadow: `0 0 40px ${G}55, 0 8px 30px rgba(0,0,0,0.3)`,
                textDecoration: 'none',
              }}
            >
              <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              Book via WhatsApp
              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
            </a>
            <a
              href="tel:+61411085973"
              className="inline-flex items-center gap-2 px-9 py-4 rounded-full font-semibold text-sm tracking-[0.12em] uppercase transition-all hover:bg-white/5"
              style={{ border: `1px solid ${G}66`, color: G, textDecoration: 'none' }}
            >
              <Phone className="w-4 h-4" />
              Call Us
            </a>
          </motion.div>

          {/* Stars */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-5 sm:mt-8 flex items-center gap-2"
          >
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
              >
                <Star className="w-4 h-4 fill-current" style={{ color: G }} />
              </motion.div>
            ))}
            <span className="text-xs ml-1" style={{ color: `${CREAM}55` }}>
              5.0 · Google Reviews
            </span>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
          initial={false}
          animate={{ opacity: 1 }}
        >
          <div className="flex flex-col items-center gap-1 ka-bounce">
            <span className="text-[9px] tracking-[0.25em] uppercase" style={{ color: `${G}77` }}>Scroll</span>
            <div className="w-px h-8" style={{ background: `linear-gradient(to bottom, ${G}88, transparent)` }} />
            <div style={{ width: 5, height: 5, borderRight: `1.5px solid ${G}88`, borderBottom: `1.5px solid ${G}88`, transform: 'rotate(45deg)', marginTop: -4 }} />
          </div>
        </motion.div>
      </div>

      {/* ════════════════════ ABOUT ════════════════════ */}
      <section id="about" className="py-28 px-6" style={{ background: DARK2 }}>
        <div className="max-w-3xl mx-auto text-center">
          <Reveal>
            <p className="text-[11px] uppercase tracking-[0.35em] mb-5" style={{ color: G }}>
              Our Story
            </p>
            <h2
              className="font-bold mb-6"
              style={{
                fontFamily: 'var(--font-playfair-var), Georgia, serif',
                fontSize: 'clamp(2rem, 6vw, 3.2rem)',
                lineHeight: 1.15,
              }}
            >
              A Family Built on Craft
            </h2>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="flex justify-center mb-8">
              <div
                className="flex items-center gap-3"
                style={{ borderTop: `1px solid ${G}44`, borderBottom: `1px solid ${G}44`, padding: '10px 0' }}
              >
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="rounded-full" style={{ width: 4, height: 4, background: G, opacity: 0.6 + i * 0.2 }} />
                ))}
              </div>
            </div>
            <p
              className="text-lg leading-relaxed"
              style={{ color: `${CREAM}bb`, fontFamily: 'var(--font-playfair-var), Georgia, serif', fontStyle: 'italic' }}
            >
              Karaca Hair &amp; Beauty Salon is a family-run gem nestled in Coolaroo, Melbourne. With decades of experience
              and a passion for their craft, Rahmi and the team treat every client like family — whether you're in for
              a quick trim or a full bridal transformation.
            </p>
          </Reveal>

          {/* Stat pills */}
          <Reveal delay={0.22}>
            <div className="mt-12 grid grid-cols-3 gap-4">
              {[
                { n: '895+', label: 'Followers' },
                { n: '5.0★', label: 'Google Rating' },
                { n: '138+', label: 'Instagram Posts' },
              ].map(s => (
                <div
                  key={s.n}
                  className="px-6 py-4 rounded-2xl text-center"
                  style={{ border: `1px solid ${G}22`, background: `${G}08` }}
                >
                  <p
                    className="text-2xl font-bold"
                    style={{ fontFamily: 'var(--font-playfair-var), Georgia, serif', color: G }}
                  >
                    {s.n}
                  </p>
                  <p className="text-xs mt-1 tracking-wider uppercase" style={{ color: `${CREAM}55` }}>
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ════════════════════ SERVICES ════════════════════ */}
      <section id="services" className="py-28 px-6" style={{ background: DARK }}>
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center mb-16">
            <p className="text-[11px] uppercase tracking-[0.35em] mb-4" style={{ color: G }}>What We Offer</p>
            <h2
              className="font-bold"
              style={{
                fontFamily: 'var(--font-playfair-var), Georgia, serif',
                fontSize: 'clamp(2rem, 6vw, 3.2rem)',
              }}
            >
              Our Services
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map(({ Icon, name, desc }) => (
              <motion.div
                key={name}
                whileHover={{ y: -5, boxShadow: `0 24px 48px rgba(0,0,0,0.45), 0 0 24px ${G}14` }}
                whileTap={{ scale: 0.97 }}
                className="p-7 rounded-2xl"
                style={{
                  background: `${G}06`,
                  border: `1px solid ${G}1A`,
                  transition: 'box-shadow 0.3s',
                }}
              >
                <div
                  className="rounded-xl flex items-center justify-center mb-5"
                  style={{
                    width: 48,
                    height: 48,
                    background: `${G}14`,
                    border: `1px solid ${G}33`,
                  }}
                >
                  <Icon className="w-5 h-5" style={{ color: G }} />
                </div>
                <h3
                  className="font-semibold text-lg mb-3"
                  style={{ fontFamily: 'var(--font-playfair-var), Georgia, serif', color: CREAM }}
                >
                  {name}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: `${CREAM}66` }}>
                  {desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Gold divider */}
      <div className="h-px" style={{ background: `linear-gradient(90deg, transparent, ${G}44, transparent)` }} />

      {/* ════════════════════ TRANSFORMATIONS ════════════════════ */}
      <section id="transformations" className="py-28 px-6" style={{ background: DARK2 }}>
        <div className="max-w-5xl mx-auto">
          <Reveal className="text-center mb-16">
            <p className="text-[11px] uppercase tracking-[0.35em] mb-4" style={{ color: G }}>The Proof</p>
            <h2
              className="font-bold mb-3"
              style={{
                fontFamily: 'var(--font-playfair-var), Georgia, serif',
                fontSize: 'clamp(2rem, 6vw, 3.2rem)',
              }}
            >
              Real Transformations
            </h2>
            <p className="text-sm tracking-wide" style={{ color: `${CREAM}55` }}>
              Drag the handle to reveal the magic
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            <BASlider
              beforeSrc="/before-1.png"
              afterSrc="/after-1.png"
              label="Colour Transformation"
            />
            <BASlider
              beforeSrc="/before-2.png"
              afterSrc="/after-2.png"
              label="Colour & Styling"
            />
          </div>

          <Reveal delay={0.2}>
            <div className="mt-14 text-center">
              <a
                href="https://wa.me/61411085973"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-9 py-4 rounded-full font-semibold text-sm tracking-[0.1em] uppercase transition-all hover:brightness-110"
                style={{
                  background: G,
                  color: DARK,
                  boxShadow: `0 0 36px ${G}44`,
                  textDecoration: 'none',
                }}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                Book Your Transformation
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Gold divider */}
      <div className="h-px" style={{ background: `linear-gradient(90deg, transparent, ${G}44, transparent)` }} />

      {/* ════════════════════ REVIEWS ════════════════════ */}
      <section id="reviews" className="py-28 px-6" style={{ background: DARK }}>
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center mb-16">
            <p className="text-[11px] uppercase tracking-[0.35em] mb-4" style={{ color: G }}>Happy Clients</p>
            <h2
              className="font-bold"
              style={{
                fontFamily: 'var(--font-playfair-var), Georgia, serif',
                fontSize: 'clamp(2rem, 6vw, 3.2rem)',
              }}
            >
              What They Say
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((r) => (
              <div
                key={r.name}
                className="relative p-7 rounded-2xl"
                style={{ background: `${G}06`, border: `1px solid ${G}18` }}
              >
                {/* Big quote */}
                <div
                  className="absolute top-4 right-6 leading-none select-none"
                  style={{
                    fontFamily: 'Georgia, serif',
                    fontSize: 72,
                    color: G,
                    opacity: 0.08,
                    lineHeight: 1,
                  }}
                >
                  &ldquo;
                </div>

                {/* Stars */}
                <div className="flex gap-1 mb-5">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-current" style={{ color: G }} />
                  ))}
                </div>

                <p
                  className="text-sm leading-relaxed mb-6"
                  style={{ color: `${CREAM}cc`, fontStyle: 'italic', fontFamily: 'var(--font-playfair-var), Georgia, serif' }}
                >
                  &ldquo;{r.text}&rdquo;
                </p>

                <div className="flex items-center gap-3">
                  <div className="rounded-full flex-shrink-0" style={{ width: 32, height: 32, background: `${G}22`, border: `1px solid ${G}44` }}>
                    <div className="w-full h-full flex items-center justify-center" style={{ color: G, fontSize: 13, fontWeight: 700 }}>
                      {r.name[0]}
                    </div>
                  </div>
                  <p className="text-xs font-semibold tracking-[0.1em] uppercase" style={{ color: G }}>
                    {r.name}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Google badge */}
          <Reveal delay={0.3}>
            <div className="mt-12 flex justify-center">
              <div
                className="inline-flex items-center gap-3 px-6 py-3 rounded-full"
                style={{ border: `1px solid ${G}33`, background: `${G}08` }}
              >
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" style={{ color: G }} />
                  ))}
                </div>
                <span className="text-xs" style={{ color: `${CREAM}88` }}>5.0 on Google · 4 Reviews</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ════════════════════ GALLERY ════════════════════ */}
      <section className="py-28 px-6" style={{ background: DARK2 }}>
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center mb-16">
            <p className="text-[11px] uppercase tracking-[0.35em] mb-4" style={{ color: G }}>Follow Along</p>
            <h2
              className="font-bold mb-3"
              style={{
                fontFamily: 'var(--font-playfair-var), Georgia, serif',
                fontSize: 'clamp(2rem, 6vw, 3.2rem)',
              }}
            >
              Our Gallery
            </h2>
            <p className="text-sm" style={{ color: `${CREAM}55` }}>
              See our latest work on Instagram
            </p>
          </Reveal>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Array.from({ length: 6 }, (_, i) => {
              const gradients = [
                `linear-gradient(135deg, #1A1410 0%, #2A1E12 100%)`,
                `linear-gradient(135deg, #12100D 0%, #1E1810 100%)`,
                `linear-gradient(155deg, #1C1510 0%, #251B0E 100%)`,
                `linear-gradient(120deg, #130F0C 0%, #201610 100%)`,
                `linear-gradient(145deg, #1A1612 0%, #231A0E 100%)`,
                `linear-gradient(130deg, #110E0B 0%, #1C1510 100%)`,
              ]
              return (
                <motion.a
                  key={i}
                  href="https://www.instagram.com/karacahairsalon/"
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  className="aspect-square rounded-xl overflow-hidden relative group"
                  style={{
                    background: gradients[i],
                    border: `1px solid ${G}18`,
                    textDecoration: 'none',
                    display: 'block',
                  }}
                >
                  {/* Subtle gold noise/texture overlay */}
                  <div
                    className="absolute inset-0 opacity-[0.06]"
                    style={{
                      backgroundImage: `radial-gradient(circle at ${20 + i * 15}% ${30 + i * 10}%, ${G} 0%, transparent 60%)`,
                    }}
                  />

                  {/* Center icon */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                    <InstagramIcon className="w-7 h-7" style={{ color: G, opacity: 0.3 }} />
                    <span className="text-[10px] tracking-[0.12em] uppercase" style={{ color: G, opacity: 0.3 }}>
                      @karacahairsalon
                    </span>
                  </div>

                  {/* Hover overlay */}
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: `${G}18`, backdropFilter: 'blur(2px)' }}
                  >
                    <InstagramIcon className="w-7 h-7" style={{ color: G }} />
                    <span className="text-[10px] font-semibold tracking-[0.18em] uppercase" style={{ color: G }}>
                      View on Instagram
                    </span>
                  </div>
                </motion.a>
              )
            })}
          </div>

          <Reveal delay={0.25}>
            <div className="mt-10 text-center">
              <a
                href="https://www.instagram.com/karacahairsalon/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold tracking-[0.12em] uppercase transition-opacity hover:opacity-70"
                style={{ color: G, textDecoration: 'none' }}
              >
                <InstagramIcon className="w-4 h-4" />
                Follow @karacahairsalon
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Gold divider */}
      <div className="h-px" style={{ background: `linear-gradient(90deg, transparent, ${G}44, transparent)` }} />

      {/* ════════════════════ CONTACT ════════════════════ */}
      <section id="contact" className="py-28 px-6" style={{ background: DARK }}>
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center mb-16">
            <p className="text-[11px] uppercase tracking-[0.35em] mb-4" style={{ color: G }}>Get In Touch</p>
            <h2
              className="font-bold"
              style={{
                fontFamily: 'var(--font-playfair-var), Georgia, serif',
                fontSize: 'clamp(2rem, 6vw, 3.2rem)',
              }}
            >
              Book &amp; Find Us
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Info column */}
            <Reveal className="space-y-8">
              {/* Hours */}
              <div className="flex gap-4">
                <div
                  className="flex-shrink-0 rounded-xl flex items-center justify-center"
                  style={{ width: 44, height: 44, background: `${G}12`, border: `1px solid ${G}28` }}
                >
                  <Clock className="w-4 h-4" style={{ color: G }} />
                </div>
                <div>
                  <h3 className="font-semibold mb-2" style={{ color: CREAM }}>Opening Hours</h3>
                  <div className="space-y-1.5 text-sm" style={{ color: `${CREAM}77` }}>
                    <div className="flex justify-between gap-8">
                      <span>Tuesday – Friday</span>
                      <span style={{ color: `${CREAM}99` }}>9:00am – 6:00pm</span>
                    </div>
                    <div className="flex justify-between gap-8">
                      <span>Saturday</span>
                      <span style={{ color: `${CREAM}99` }}>9:00am – 5:30pm</span>
                    </div>
                    <div className="flex justify-between gap-8">
                      <span>Sunday – Monday</span>
                      <span style={{ color: `${CREAM}55` }}>Closed</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Address */}
              <div className="flex gap-4">
                <div
                  className="flex-shrink-0 rounded-xl flex items-center justify-center"
                  style={{ width: 44, height: 44, background: `${G}12`, border: `1px solid ${G}28` }}
                >
                  <MapPin className="w-4 h-4" style={{ color: G }} />
                </div>
                <div>
                  <h3 className="font-semibold mb-1" style={{ color: CREAM }}>Address</h3>
                  <p className="text-sm leading-relaxed" style={{ color: `${CREAM}77` }}>
                    20/6 Motto Drive<br />
                    Coolaroo VIC 3048<br />
                    Melbourne, Australia
                  </p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex gap-4">
                <div
                  className="flex-shrink-0 rounded-xl flex items-center justify-center"
                  style={{ width: 44, height: 44, background: `${G}12`, border: `1px solid ${G}28` }}
                >
                  <Phone className="w-4 h-4" style={{ color: G }} />
                </div>
                <div>
                  <h3 className="font-semibold mb-1" style={{ color: CREAM }}>Phone</h3>
                  <a
                    href="tel:+61411085973"
                    className="text-sm hover:opacity-80 transition-opacity"
                    style={{ color: `${CREAM}77`, textDecoration: 'none' }}
                  >
                    +61 411 085 973
                  </a>
                </div>
              </div>

              {/* WhatsApp button */}
              <a
                href="https://wa.me/61411085973"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-8 py-4 rounded-full font-semibold text-sm tracking-[0.1em] uppercase transition-all hover:brightness-110 hover:shadow-xl"
                style={{
                  background: G,
                  color: DARK,
                  boxShadow: `0 0 28px ${G}33`,
                  textDecoration: 'none',
                }}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                Book on WhatsApp
              </a>
            </Reveal>

            {/* Map */}
            <Reveal delay={0.14}>
              <div
                className="rounded-2xl overflow-hidden"
                style={{ height: 400, border: `1px solid ${G}22` }}
              >
                <iframe
                  src="https://maps.google.com/maps?q=20%2F6+Motto+Drive+Coolaroo+VIC+3048&output=embed&z=16"
                  width="100%"
                  height="100%"
                  style={{ border: 0, filter: 'invert(88%) hue-rotate(180deg) saturate(0.6) brightness(0.9)' }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Karaca Hair & Beauty Salon"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ════════════════════ FOOTER ════════════════════ */}
      <footer
        className="py-12 px-6 text-center"
        style={{ background: '#140610', borderTop: `1px solid ${G}22` }}
      >
        <div className="max-w-xl mx-auto flex flex-col items-center gap-5">
          <div
            className="rounded-full overflow-hidden"
            style={{ width: 52, height: 52, border: `1.5px solid ${G}44`, boxShadow: `0 0 20px ${G}22` }}
          >
            <Image
              src="/logo.jpeg"
              alt="Karaca"
              width={104}
              height={104}
              className="w-full h-full object-cover"
              style={{ objectPosition: 'center 42%', transform: 'scale(1.18)' }}
            />
          </div>

          <div>
            <h3
              className="font-bold text-lg"
              style={{ fontFamily: 'var(--font-playfair-var), Georgia, serif', color: G }}
            >
              Karaca Hair &amp; Beauty Salon
            </h3>
            <p className="text-xs mt-1" style={{ color: `${CREAM}44` }}>Coolaroo, Melbourne VIC 3048</p>
          </div>

          <a
            href="https://www.instagram.com/karacahairsalon/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs tracking-[0.15em] uppercase transition-opacity hover:opacity-70"
            style={{ color: `${CREAM}55`, textDecoration: 'none' }}
          >
            <InstagramIcon className="w-3.5 h-3.5" />
            @karacahairsalon
          </a>

          <div className="h-px w-24" style={{ background: `${G}22` }} />

          <p className="text-[11px]" style={{ color: `${CREAM}25` }}>
            © {new Date().getFullYear()} Karaca Hair &amp; Beauty Salon · All rights reserved
          </p>
        </div>
      </footer>
    </div>
  )
}
