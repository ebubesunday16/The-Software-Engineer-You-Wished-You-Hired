'use client'
import { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring, MotionValue } from 'motion/react'

// ─── AnimatedWord ──────────────────────────────────────────────────────────────
// Receives the shared smooth MotionValue + its own numeric [start, end] window.
// useTransform is called here — inside a component — so hook count is always fixed.
function AnimatedWord({
  word,
  smooth,
  start,
  end,
}: {
  word: string
  smooth: MotionValue<number>
  start: number
  end: number
}) {
  // Map scroll range → 0…1 for this word, allowing values outside [0,1]
  const progress = useTransform(smooth, [start, end], [0, 1], { clamp: false })

  const color = useTransform(
    progress,
    [-0.05, 0,          0.4,       0.41,      0.72,      1          ],
    ['#0C0D0D', '#252727', '#252727', '#686a6a', '#686a6a', '#FBFFFE']
  )
  const bg = useTransform(
    progress,
    [-0.05, 0,          0.4,       0.41,      1         ],
    ['#0C0D0D', '#252727', '#252727', '#0C0D0D', '#0C0D0D']
  )
  const radius = useTransform(
    progress,
    [-0.05, 0,      0.01,    0.4,     0.41  ],
    ['0px', '0px',  '999px', '999px', '3px' ]
  )

  return (
    <motion.span
      style={{
        display: 'inline-block',
        verticalAlign: 'baseline',
        color,
        backgroundColor: bg,
        borderRadius: radius,
        paddingTop: '0',
        paddingBottom: '0',
        paddingLeft: '0.05em',
        paddingRight: '0.05em',
        marginRight: '0.2em',
        lineHeight: 1,
      }}
    >
      {word}
    </motion.span>
  )
}

// ─── Main ──────────────────────────────────────────────────────────────────────
const TEXT =
  "Emmanuel Sunday holds a BSc in Computer Science and has spent four years building software applications for the healthcare and fintech industries. For him, one obsession has never changed: products that hold up when real people rely on them. These days, that means putting AI to practical use."

const WORDS = TEXT.split(' ')
const TOTAL = WORDS.length
const WINDOW = 0.5

// Pre-compute static start/end bounds per word — plain data, no hooks
const WORD_RANGES = WORDS.map((_, i) => {
  const centre = i / (TOTAL - 1)
  return {
    start: Math.max(0, centre - WINDOW / 2),
    end:   Math.min(1, centre + WINDOW / 2),
  }
})

export default function MoreIntroduction() {
  const containerRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'end 0.1'],
  })

  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 22, mass: 0.5 })

  return (
    <div
      ref={containerRef}
      className='relative bg-brand-black px-4'
      style={{ minHeight: '280vh', paddingTop: '10rem', paddingBottom: '10rem' }}
    >
      <div
        className='sticky max-w-[1100px] mx-auto'
        style={{ top: '15vh' }}
      >

        {/* ── Scroll-driven word reveal ──────────────────────────────────── */}
        <div
          className='font-bold text-[28px] sm:text-[36px] lg:text-[52px] w-full'
          style={{ lineHeight: 1.3 }}
        >
          {WORDS.map((word, i) => (
            <AnimatedWord
              key={i}
              word={word}
              smooth={smooth}
              start={WORD_RANGES[i].start}
              end={WORD_RANGES[i].end}
            />
          ))}
        </div>

      </div>
    </div>
  )
}
