'use client'
import React, { useRef, useState, useLayoutEffect, useEffect } from 'react'
import { motion, AnimatePresence, useInView, useScroll, useTransform } from 'motion/react'
import { Hashtag, Zoom, Clapper } from '@/assets/svg'
import { useClickSound } from '@/hooks/useClickSound'

// ─── Right-pointing arrow chip ────────────────────────────────────────────────
const ArrowChip = ({
  color, children, className = '', style = {},
}: {
  color: string; children: React.ReactNode; className?: string; style?: React.CSSProperties
}) => (
  <span className={`relative inline-flex items-center ${className}`} style={style}>
    <svg viewBox='0 0 226 67' fill='none' xmlns='http://www.w3.org/2000/svg'
      className='absolute inset-0 w-full h-full' preserveAspectRatio='none'>
      <path d='M0 6C0 2.686 2.686 0 6 0H186L226 33.5L186 67H6C2.686 67 0 64.314 0 61V6Z'
        fill={color} stroke='#3D3D3D' strokeWidth='1' />
    </svg>
    <span className='relative z-10 font-sans font-bold text-brand-black whitespace-nowrap'
      style={{ fontSize: 'clamp(11px, 1.2vw, 18px)', paddingLeft: '18%', paddingRight: '22%', fontWeight: 800 }}>
      {children}
    </span>
  </span>
)

// ─── Types ────────────────────────────────────────────────────────────────────
type ShapeId = 'hashtag' | 'zoom' | 'clapper' | 'product' | 'backend' | 'frontend'

// ─── Single shape renderer ────────────────────────────────────────────────────
// staggerDelay: pushed into every transition so the spawn itself is delayed.
// Circles: scale 0→1 spawn, scale 1→0 despawn.
// Chips: scale 0→1 spawn, then breathing space, then slide horizontally.
const Shape = ({
  id, phase, fromLeft, sz, chipH, chipW, staggerDelay,
}: {
  id: ShapeId; phase: number; fromLeft: boolean
  sz: string; chipH: string; chipW: string
  staggerDelay: number
}) => {
  const spawnDur = 0.35
  const breathe  = 0.4   // gap between chip spawn-complete and slide start

  if (id === 'hashtag') return (
    <motion.div key={`h-${phase}`}
      className='flex items-center justify-center rounded-full border border-[#242525]'
      style={{ width: sz, height: sz, backgroundColor: '#0496FF' }}
      initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
      transition={{ duration: spawnDur, delay: staggerDelay, ease: 'easeOut' }}>
      <Hashtag style={{ width: '66%', height: '66%' }} />
    </motion.div>
  )

  if (id === 'zoom') return (
    <motion.div key={`z-${phase}`}
      className='flex items-center justify-center rounded-[8px]'
      style={{ width: sz, height: sz, backgroundColor: '#D64045' }}
      initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
      transition={{ duration: spawnDur, delay: staggerDelay, ease: 'easeOut' }}>
      <Zoom style={{ width: '90%', height: '90%' }} />
    </motion.div>
  )

  if (id === 'clapper') return (
    <motion.div key={`c-${phase}`}
      className='flex items-center justify-center rounded-[8px]'
      style={{ width: sz, height: sz, backgroundColor: '#0496FF' }}
      initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
      transition={{ duration: spawnDur, delay: staggerDelay, ease: 'easeOut' }}>
      <Clapper width='66%' height='66%' />
    </motion.div>
  )

  // Chip: outer scales up (spawn), inner slides after spawn + breathe
  const chipColors: Record<string, string> = {
    product: '#FFBC42', backend: '#73A580', frontend: '#0496FF',
  }
  const labels: Record<string, string> = {
    product: 'Product', backend: 'Backend', frontend: 'Frontend',
  }

  return (
    <motion.div key={`${id}-${phase}`}
      style={{ height: chipH, width: chipW, originX: fromLeft ? 0 : 1, originY: 0.5 }}
      initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
      transition={{ duration: spawnDur, delay: staggerDelay, ease: 'easeOut' }}>
      <motion.div
        style={{ height: '100%', width: '100%' }}
        initial={{ x: fromLeft ? -32 : 32 }}
        animate={{ x: 0 }}
        exit={{ x: fromLeft ? -32 : 32 }}
        transition={{ duration: 0.32, ease: 'easeOut', delay: staggerDelay + spawnDur + breathe }}>
        <ArrowChip color={chipColors[id]} className='w-full h-full'>
          {labels[id]}
        </ArrowChip>
      </motion.div>
    </motion.div>
  )
}

// ─── Slot wrapper — renders one shape at a time with AnimatePresence ──────────
const Slot = ({
  shapeId, phase, fromLeft, sz, chipH, chipW, staggerDelay,
  style, className = '',
}: {
  shapeId: ShapeId; phase: number; fromLeft: boolean
  sz: string; chipH: string; chipW: string
  staggerDelay: number
  style: React.CSSProperties
  className?: string
}) => (
  <div className={`absolute pointer-events-none ${className}`} style={style}>
    <AnimatePresence mode='wait'>
      <Shape
        key={`${phase}-${shapeId}`}
        id={shapeId} phase={phase} fromLeft={fromLeft}
        sz={sz} chipH={chipH} chipW={chipW}
        staggerDelay={staggerDelay}
      />
    </AnimatePresence>
  </div>
)

// ─── Arrangements ─────────────────────────────────────────────────────────────
// 5 slots: [hashPos, zoomPos, productPos, backendRow, frontendRow]
// 6 shapes: hashtag, zoom, clapper, product, backend, frontend
// Each arrangement assigns one unique shape per slot (clapper rotates through)
// Desktop uses all 5 slots; mobile uses slots 0–3 only (frontend slot hidden)
const ARRANGEMENTS: ShapeId[][] = [
  //  slot0       slot1       slot2       slot3       slot4
  ['hashtag',  'zoom',     'product',  'backend',  'frontend'],
  ['zoom',     'clapper',  'backend',  'hashtag',  'product' ],
  ['clapper',  'product',  'frontend', 'zoom',     'backend' ],
  ['backend',  'hashtag',  'clapper',  'frontend', 'zoom'    ],
  ['product',  'frontend', 'hashtag',  'clapper',  'backend' ],
  ['frontend', 'backend',  'zoom',     'product',  'hashtag' ],
]

// Mobile: slots 0–3 only, frontend shape can fill those slots too
const ARRANGEMENTS_MOBILE: ShapeId[][] = [
  ['hashtag',  'zoom',     'product',  'backend'  ],
  ['zoom',     'clapper',  'backend',  'frontend' ],
  ['clapper',  'frontend', 'hashtag',  'zoom'     ],
  ['backend',  'hashtag',  'clapper',  'product'  ],
  ['product',  'backend',  'frontend', 'clapper'  ],
  ['frontend', 'product',  'zoom',     'hashtag'  ],
]

// stagger delay per slot (seconds)
const STAGGER = [0, 0.18, 0.36, 0.54, 0.72]

// ─── Component ────────────────────────────────────────────────────────────────
const Finally = () => {
  const pageRef      = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const humanRef     = useRef<HTMLSpanElement>(null)
  const productRef   = useRef<HTMLSpanElement>(null)
  const theRef       = useRef<HTMLSpanElement>(null)
  const playClick    = useClickSound()

  const isInView = useInView(pageRef, { once: true })

  const { scrollYProgress } = useScroll({
    target: pageRef,
    offset: ['start end', 'end start'],
  })

  const [hashPos,  setHashPos]  = useState({ top: 0, left: 0 })
  const [zoomPos,  setZoomPos]  = useState({ top: 0, left: 0 })
  const [frontPos, setFrontPos] = useState({ top: 0, left: 0 })
  const [theLeft,  setTheLeft]  = useState(0)
  const [measured, setMeasured] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  const sz    = 'clamp(36px, 6vw, 88px)'
  const chipH = 'clamp(28px, 4.8vw, 67px)'
  const chipW = 'clamp(90px, 15vw, 226px)'

  useLayoutEffect(() => {
    const measure = () => {
      if (!containerRef.current || !humanRef.current || !productRef.current || !theRef.current) return
      const base      = containerRef.current.getBoundingClientRect()
      const human     = humanRef.current.getBoundingClientRect()
      const product   = productRef.current.getBoundingClientRect()
      const the       = theRef.current.getBoundingClientRect()
      const stickerPx = Math.min(88, Math.max(36, window.innerWidth * 0.06))

      setIsMobile(window.innerWidth < 1024)
      setHashPos({ left: human.left - base.left, top: human.top - base.top - stickerPx * 0.6 })
      setZoomPos({ left: human.right - base.left - stickerPx * 0.3, top: human.top - base.top - stickerPx * 0.9 })
      setFrontPos({ left: product.left - base.left, top: product.top - base.top - product.height * 0.3 })
      setTheLeft(the.left - base.left)
      setMeasured(true)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const [phase,   setPhase]   = useState(0)
  const [spawned, setSpawned] = useState(false)

  useEffect(() => {
    if (!isInView || !measured) return
    const t = setTimeout(() => setSpawned(true), 1250)
    return () => clearTimeout(t)
  }, [isInView, measured])

  useEffect(() => {
    if (!spawned) return
    const t = setInterval(() => setPhase(p => (p + 1) % ARRANGEMENTS.length), 5000)
    return () => clearInterval(t)
  }, [spawned])

  const arr    = isMobile ? ARRANGEMENTS_MOBILE[phase % ARRANGEMENTS_MOBILE.length] : ARRANGEMENTS[phase]
  const slotW  = typeof window !== 'undefined' && window.innerWidth

  return (
    <div className='bg-brand-black'>
      <motion.div
        ref={pageRef}
        id='finally'
        className='relative bg-brand-black overflow-hidden min-h-screen flex flex-col items-center justify-center gap-6 px-4 pt-20 pb-10 lg:pt-16 lg:pb-8'
        style={{
          borderTopLeftRadius:  useTransform(scrollYProgress, [0, 0.067, 0.134, 0.2, 0.4], [72, 16, 16, 10.66, 0]),
          borderTopRightRadius: useTransform(scrollYProgress, [0, 0.067, 0.134, 0.2, 0.4], [72, 16, 16, 10.66, 0]),
          y: useTransform(scrollYProgress, [0, 0.134, 0.3, 0.4], [0, -100, -40, 0]),
        }}
      >
        {/* ── Headline ───────────────────────────────────────────────────── */}
        <div ref={containerRef} className='relative w-full'>
          <motion.p
            className='font-champBlack text-brand-white text-center w-full relative'
            style={{ fontSize: 'clamp(32px, 5.5vw, 72px)', lineHeight: 1.2, zIndex: 10 }}
            initial={{ opacity: 0, y: 16 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <span ref={theRef}>The</span> <span ref={humanRef}>human</span> behind<br />
            the working <span ref={productRef}>pr</span>oduct.
          </motion.p>

          {/* Slot 0 — hash position */}
          {measured && spawned && (
            <Slot shapeId={arr[0]} phase={phase} fromLeft={true}
              sz={sz} chipH={chipH} chipW={chipW}
              staggerDelay={STAGGER[0]}
              style={{ top: isMobile ? hashPos.top - 16 : hashPos.top, left: hashPos.left, zIndex: 1 }}
            />
          )}

          {/* Slot 1 — zoom position */}
          {measured && spawned && (
            <Slot shapeId={arr[1]} phase={phase} fromLeft={false}
              sz={sz} chipH={chipH} chipW={chipW}
              staggerDelay={STAGGER[1]}
              style={{ top: zoomPos.top, left: zoomPos.left, zIndex: 20 }}
            />
          )}

          {/* Slot 2 — product chip position */}
          {measured && spawned && (
            <Slot shapeId={arr[2]} phase={phase} fromLeft={true}
              sz={sz} chipH={chipH} chipW={chipW}
              staggerDelay={STAGGER[2]}
              style={{
                top:  frontPos.top,
                left: isMobile ? frontPos.left - (slotW as number) * 0.2 : frontPos.left,
                zIndex: 20,
              }}
            />
          )}
        </div>

        {/* ── Chip row ───────────────────────────────────────────────────── */}
        <div className='w-full relative flex items-center -mt-4 sm:-mt-8 lg:-mt-10' style={{ height: chipH }}>

          {/* Slot 3 — backend row */}
          {measured && spawned && (
            <Slot shapeId={arr[3]} phase={phase} fromLeft={true}
              sz={sz} chipH={chipH} chipW={chipW}
              staggerDelay={STAGGER[3]}
              style={{ left: isMobile ? theLeft + (slotW as number) * 0.35 : theLeft }}
            />
          )}

          {/* Slot 4 — frontend row (desktop only) */}
          {measured && spawned && !isMobile && (
            <Slot shapeId={arr[4]} phase={phase} fromLeft={false}
              sz={sz} chipH={chipH} chipW={chipW}
              staggerDelay={STAGGER[4]}
              style={{ left: Math.max(0, frontPos.left - (slotW as number) * 0.08) }}
            />
          )}
        </div>

        {/* ── Subtext ────────────────────────────────────────────────────── */}
        <motion.p
          className='font-sans text-[#FDF9F0] text-center text-sm sm:text-base max-w-[462px] leading-relaxed'
          initial={{ opacity: 0, y: 10 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 1.1 }}
        >
          Ideas are easier to turn into prototypes than ever. But making them useful, reliable, and ready for real people takes more than a few prompts. That&apos;s the kind of work I enjoy.
        </motion.p>

        {/* ── Contact buttons ────────────────────────────────────────────── */}
        <motion.div
          className='flex flex-wrap gap-3 justify-center'
          initial={{ opacity: 0, y: 10 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 1.2 }}
        >
          <a href='mailto:ebubesunday16@gmail.com'
            onClick={playClick}
            className='bg-primary text-brand-black font-sans font-bold text-sm py-3 px-6 rounded-full hover:opacity-90 transition-opacity'>
            Get In Touch
          </a>
          <a href='https://www.linkedin.com/in/emannsunday/' target='_blank' rel='noopener noreferrer'
            onClick={playClick}
            className='border border-brand-white/30 text-brand-white font-sans font-bold text-sm py-3 px-6 rounded-full hover:border-brand-white/60 transition-colors'>
            LinkedIn
          </a>
          <a href='https://wa.me/2348054730811' target='_blank' rel='noopener noreferrer'
            onClick={playClick}
            className='border border-brand-white/30 text-brand-white font-sans font-bold text-sm py-3 px-6 rounded-full hover:border-brand-white/60 transition-colors'>
            WhatsApp
          </a>
        </motion.div>

      </motion.div>
    </div>
  )
}

export default Finally
