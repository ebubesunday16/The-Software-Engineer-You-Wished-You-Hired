'use client'
import { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'motion/react'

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

// ─── Component ────────────────────────────────────────────────────────────────
// Wraps both Introduction + MoreIntroduction sections.
// Tracks scroll across the combined span and cross-fades the label.
export default function IntroLabel({ children }: { children: React.ReactNode }) {
  const wrapperRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start 0.9', 'end 0.1'],
  })

  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 22, mass: 0.5 })

  // Label enters at the very start
  const labelOpacity = useTransform(smooth, [0, 0.04], [0, 1])
  const labelY       = useTransform(smooth, [0, 0.04], [10, 0])

  // Introduction section occupies roughly the first 25% of the combined scroll
  // (Introduction is ~1 screen tall, MoreIntroduction is ~2.8× screens tall)
  // Transition happens around 0.22–0.28 of combined progress
  const SWAP_START = 0.22
  const SWAP_END   = 0.28

  // "Introduction" fades out, "More Introduction" fades in
  const intro1Opacity = useTransform(smooth, [SWAP_START, SWAP_END], [1, 0])
  const intro1Y       = useTransform(smooth, [SWAP_START, SWAP_END], [0, -8])
  const intro2Opacity = useTransform(smooth, [SWAP_START, SWAP_END], [0, 1])
  const intro2Y       = useTransform(smooth, [SWAP_START, SWAP_END], [8, 0])

  // Badge number flips the same way
  const num1Opacity = useTransform(smooth, [SWAP_START, SWAP_END], [1, 0])
  const num1Y       = useTransform(smooth, [SWAP_START, SWAP_END], [0, -6])
  const num2Opacity = useTransform(smooth, [SWAP_START, SWAP_END], [0, 1])
  const num2Y       = useTransform(smooth, [SWAP_START, SWAP_END], [6, 0])

  return (
    <div ref={wrapperRef} className='relative'>

      {/* ── Sticky label ──────────────────────────────────────────────────── */}
      <motion.div
        className='sticky z-20 flex justify-center pointer-events-none'
        style={{ top: '2rem', opacity: labelOpacity, y: labelY }}
      >
        <div className='flex flex-row items-center gap-[15px]'>

          {/* Badge — stacked so 1 and 2 overlap and cross-fade */}
          <div style={{ position: 'relative' }} className='flex items-center justify-center leading-none'>

            {/* Badge 1 */}
            <motion.span
              className='flex'
              style={{ opacity: num1Opacity, y: num1Y, position: 'absolute' }}
            >
              <span className='flex sm:hidden'>
                <TrapeziumBadge fill='#FBFFFE' w={28} h={24}>
                  <span style={{ fontWeight: 700, fontSize: 10, color: '#0C0D0D' }}>1</span>
                </TrapeziumBadge>
              </span>
              <span className='hidden sm:flex'>
                <TrapeziumBadge fill='#FBFFFE' w={41} h={36}>
                  <span style={{ fontWeight: 700, fontSize: 14, color: '#0C0D0D' }}>1</span>
                </TrapeziumBadge>
              </span>
            </motion.span>

            {/* Badge 2 — same size so the container doesn't jump */}
            <motion.span
              className='flex'
              style={{ opacity: num2Opacity, y: num2Y }}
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
            </motion.span>

          </div>

          {/* Text pill — stacked the same way */}
          <div style={{ position: 'relative' }}>

            <motion.div
              style={{ opacity: intro1Opacity, y: intro1Y, position: 'absolute', whiteSpace: 'nowrap' }}
            >
              <div className='inline-flex items-center font-semibold text-[10px] sm:text-xs text-[#FBFFFE] py-1 px-2 sm:py-1.5 sm:px-2.5 rounded-[12px] whitespace-nowrap' style={{ outline: '1px solid #FBFFFE' }}>
                Introduction
              </div>
            </motion.div>

            <motion.div
              style={{ opacity: intro2Opacity, y: intro2Y, whiteSpace: 'nowrap' }}
            >
              <div className='inline-flex items-center font-semibold text-[10px] sm:text-xs text-[#FBFFFE] py-1 px-2 sm:py-1.5 sm:px-2.5 rounded-[12px] whitespace-nowrap' style={{ outline: '1px solid #FBFFFE' }}>
                More Introduction
              </div>
            </motion.div>

          </div>
        </div>
      </motion.div>

      {/* ── Both sections ─────────────────────────────────────────────────── */}
      {children}

    </div>
  )
}
