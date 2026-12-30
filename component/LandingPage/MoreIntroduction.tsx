'use client'
import { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring, MotionValue } from 'motion/react'

// ─── Trapezium badge ───────────────────────────────────────────────────────────
const TrapeziumBadge = ({
  fill, w, h, children,
}: {
  fill: string; w: number; h: number; children: React.ReactNode
}) => (
  <span style={{ position: 'relative', display: 'inline-block', width: w, height: h, flexShrink: 0 }}>
    <svg viewBox='0 0 180 176' fill='none' xmlns='http://www.w3.org/2000/svg'
      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
      preserveAspectRatio='none'>
      <path d='M0 18C0 8.05887 8.05887 0 18 0L130.717 0C137.844 0 144.301 4.20612 147.181 10.7261L177.804 80.0417C179.841 84.6522 179.851 89.9054 177.833 94.5239L147.159 164.708C144.294 171.264 137.819 175.5 130.666 175.5H18C8.05886 175.5 0 167.441 0 157.5V18Z' fill={fill} />
    </svg>
    <span style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '73%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {children}
    </span>
  </span>
)

// ─── AnimatedWord ──────────────────────────────────────────────────────────────
//
// Each word receives a progress value that is the scroll position mapped
// specifically to that word's window. The mapping goes from -1 to 2:
//
//   progress < 0      → word is AHEAD of the window (not yet reached)
//   progress 0 → 1    → word is INSIDE the window (the active 3-line zone)
//   progress > 1      → word is BEHIND the window (already passed)
//
// Visual states:
//   progress < 0      → invisible: color = bg = #0C0D0D, no pill
//   progress 0→0.4    → blob:  color = bg = #252727, pill shape
//   progress 0.4→0.7  → grey:  bg = #0C0D0D, color = #686a6a, still pill
//   progress 0.7→1    → white: color = #FBFFFE, pill gone
//   progress > 1      → invisible again: color = #0C0D0D, no pill
//
// Fixed padding always — zero layout shift.

function AnimatedWord({
  word,
  progress,
}: {
  word: string
  progress: MotionValue<number>
}) {
  // Color:
  //  before window (< 0) → page bg (invisible)
  //  blob zone           → matches blob bg (invisible in blob)
  //  grey zone           → grey
  //  white zone          → white
  //  after window (> 1)  → page bg (invisible)
  // Color:
  //  before window (< 0) → invisible (page bg)
  //  blob zone (0–0.4)   → matches blob bg (invisible in blob)
  //  grey zone (0.4–0.7) → grey
  //  white zone (0.7–1+) → white — stays white forever once revealed
  const color = useTransform(
    progress,
    [-0.05, 0,          0.4,       0.41,      0.72,      1       ],
    ['#0C0D0D', '#252727', '#252727', '#686a6a', '#686a6a', '#FBFFFE']
  )

  // Background:
  //  before window → page bg (no pill)
  //  blob zone     → pill color
  //  past blob     → page bg (stays page bg forever)
  const bg = useTransform(
    progress,
    [-0.05, 0,          0.4,       0.41,      1       ],
    ['#0C0D0D', '#252727', '#252727', '#0C0D0D', '#0C0D0D']
  )

  // Border radius: pill during blob zone only, gone once grey starts
  const radius = useTransform(
    progress,
    [-0.05, 0,      0.01,    0.4,     0.41  ],
    ['0px', '0px',  '999px', '999px', '3px' ]
  )

  return (
    <motion.span
      style={{
        display: 'inline-block',
        color,
        backgroundColor: bg,
        borderRadius: radius,
        // Fixed — never changes — zero layout shift
        paddingTop: '0.06em',
        paddingBottom: '0.06em',
        paddingLeft: '0.05em',
        paddingRight: '0.05em',
        marginRight: '0.2em',
        verticalAlign: 'middle',
        lineHeight: 'inherit',
      }}
    >
      {word}
    </motion.span>
  )
}

// ─── Main ──────────────────────────────────────────────────────────────────────
const TEXT =
  "I'm a senior computer science student with 3 years of experience building software applications across health and finance industry. These days, I'm focused on AI engineering and building products that put AI to practical use."

const WORDS = TEXT.split(' ')
const TOTAL = WORDS.length

// WINDOW is the fraction of scroll range that the active 3-line zone spans.
// At any scroll position, only words whose centre falls within ±WINDOW/2 of
// the current scroll front are "active". The rest are invisible.
// ~3 lines ≈ about 18-20 words out of 38 total → roughly 50% of the text.
const WINDOW = 0.5

export default function MoreIntroduction() {
  const containerRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'end 0.1'],
  })

  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 22, mass: 0.5 })

  // Per-word progress: maps scroll position to a -1…2 range for each word.
  // Inside [0, 1] = active window. Outside = invisible.
  const wordValues: MotionValue<number>[] = WORDS.map((_, i) => {
    // The centre of word i in scroll-fraction space
    const centre = i / (TOTAL - 1)
    // The scroll range this word is "active" in
    const start = Math.max(0, centre - WINDOW / 2)
    const end   = Math.min(1, centre + WINDOW / 2)
    // Map: scroll at `start` → progress 0, scroll at `end` → progress 1
    // Scroll before start → progress < 0 (ahead)
    // Scroll after end   → progress > 1 (behind)
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return useTransform(smooth, [start, end], [0, 1], { clamp: false })
  })

  const labelOpacity = useTransform(scrollYProgress, [0, 0.06], [0, 1])
  const labelY       = useTransform(scrollYProgress, [0, 0.06], [10, 0])

  return (
    <div
      ref={containerRef}
      className='bg-brand-black px-4'
      style={{ minHeight: '280vh', paddingTop: '10rem', paddingBottom: '10rem' }}
    >
      <div
        className='sticky max-w-[1200px] mx-auto flex flex-col items-center gap-y-14 sm:gap-y-16 lg:gap-y-20'
        style={{ top: '15vh' }}
      >

        {/* ── Label ─────────────────────────────────────────────────────── */}
        <motion.div
          className='flex flex-row items-center gap-[15px]'
          style={{ opacity: labelOpacity, y: labelY }}
        >
          <span className='flex sm:hidden'>
            <TrapeziumBadge fill='#FBFFFE' w={28} h={24}>
              <span style={{ fontWeight: 700, fontSize: 10, color: '#0C0D0D' }}>2</span>
            </TrapeziumBadge>
          </span>
          <span className='hidden sm:flex'>
            <TrapeziumBadge fill='#FBFFFE' w={41} h={36}>
              <span style={{ fontWeight: 700, fontSize: 14, color: '#0C0D0D' }}>2</span>
            </TrapeziumBadge>
          </span>
          <div
            className='inline-flex items-center font-semibold text-[10px] sm:text-xs text-brand-white py-1 px-2 sm:py-1.5 sm:px-2.5 rounded-[12px] whitespace-nowrap'
            style={{ outline: '1px solid #FBFFFE' }}
          >
            More Introduction
          </div>
        </motion.div>

        {/* ── Scroll-driven word reveal ──────────────────────────────────── */}
        <div
          className='font-bold text-[24px] sm:text-[36px] lg:text-[52px] max-w-[1142px] w-full'
          style={{ lineHeight: 1.3 }}
        >
          {WORDS.map((word, i) => (
            <AnimatedWord key={i} word={word} progress={wordValues[i]} />
          ))}
        </div>

      </div>
    </div>
  )
}
