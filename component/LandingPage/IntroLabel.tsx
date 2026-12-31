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

// ─── Types ─────────────────────────────────────────────────────────────────────
interface Section {
  label: string
  /** 0–1 fraction of the wrapper's total scroll at which this section becomes active.
   *  Defaults to evenly distributed if omitted. */
  at?: number
}

interface IntroLabelProps {
  children: React.ReactNode
  sections: Section[]
  /** Badge number to start counting from. Defaults to 1. */
  startCount?: number
  /** Hide the sticky label on lg+ screens */
  hideOnDesktop?: boolean
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function IntroLabel({ children, sections, startCount = 1, hideOnDesktop = false }: IntroLabelProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start 0.5', 'end 0.1'],
  })

  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 22, mass: 0.5 })

  // Label enters at the very start
  const labelOpacity = useTransform(smooth, [0, 0.04], [0, 1])
  const labelY       = useTransform(smooth, [0, 0.04], [10, 0])

  // Compute swap thresholds for each section transition
  // Each threshold is the midpoint between adjacent section activation points
  const count = sections.length
  const activationPoints = sections.map((s, i) =>
    s.at !== undefined ? s.at : i / count
  )

  // For each section, build opacity/y transforms
  // A section is fully visible between its activation and the next section's activation
  const FADE = 0.04 // duration of cross-fade in scroll-progress units

  const sectionTransforms = activationPoints.map((start, i) => {
    const end = activationPoints[i + 1] ?? 1

    const opacity = useTransform(
      smooth,
      i === 0
        ? [start, start + FADE, end - FADE, end]
        : [start - FADE, start, end - FADE, end],
      i === 0
        ? [1, 1, 1, 0]
        : [0, 1, 1, i === count - 1 ? 1 : 0]
    )
    const y = useTransform(
      smooth,
      i === 0
        ? [end - FADE, end]
        : [start - FADE, start],
      i === 0 ? [0, -8] : [8, 0]
    )
    const numOpacity = opacity
    const numY = y

    return { opacity, y, numOpacity, numY }
  })

  return (
    <div ref={wrapperRef} className='relative'>

      {/* ── Sticky label ──────────────────────────────────────────────────── */}
      <motion.div
        className={hideOnDesktop
          ? 'sticky z-40 pointer-events-none py-5 flex justify-center items-center lg:hidden'
          : 'sticky z-40 pointer-events-none py-5 flex justify-center items-center'}
        style={{
          top: 0,
          opacity: labelOpacity,
          y: labelY,
          position: 'sticky',
          left: 0,
          width: '100vw',
          marginLeft: 'calc(-50vw + 50%)',
        }}
      >
        <div className='flex flex-row items-center gap-[15px]'>

          {/* Badge — all stacked, cross-fade between sections */}
          <div style={{ position: 'relative' }} className='flex items-center justify-center leading-none'>
            {sections.map((_, i) => {
              const { numOpacity, numY } = sectionTransforms[i]
              const isLast = i === count - 1
              return (
                <motion.span
                  key={i}
                  className='flex'
                  style={{
                    opacity: numOpacity,
                    y: numY,
                    position: isLast ? 'relative' : 'absolute',
                  }}
                >
                  <span className='flex sm:hidden'>
                    <TrapeziumBadge fill='#FBFFFE' w={28} h={24}>
                      <span style={{ fontWeight: 700, fontSize: 10, color: '#0C0D0D' }}>{startCount + i}</span>
                    </TrapeziumBadge>
                  </span>
                  <span className='hidden sm:flex'>
                    <TrapeziumBadge fill='#FBFFFE' w={41} h={36}>
                      <span style={{ fontWeight: 700, fontSize: 14, color: '#0C0D0D' }}>{startCount + i}</span>
                    </TrapeziumBadge>
                  </span>
                </motion.span>
              )
            })}
          </div>

          {/* Text pill — stacked the same way */}
          <div style={{ position: 'relative' }}>
            {sections.map((section, i) => {
              const { opacity, y } = sectionTransforms[i]
              const isLast = i === count - 1
              return (
                <motion.div
                  key={i}
                  style={{
                    opacity,
                    y,
                    whiteSpace: 'nowrap',
                    position: isLast ? 'relative' : 'absolute',
                  }}
                >
                  <div className='inline-flex items-center font-semibold text-[10px] sm:text-xs text-[#FBFFFE] py-1 px-2 sm:py-1.5 sm:px-2.5 rounded-[12px] whitespace-nowrap' style={{ outline: '1px solid #FBFFFE' }}>
                    {section.label}
                  </div>
                </motion.div>
              )
            })}
          </div>

        </div>
      </motion.div>

      {/* ── All sections ──────────────────────────────────────────────────── */}
      {children}

    </div>
  )
}
