'use client'
import { useRef } from 'react'
import { motion, useInView } from 'motion/react'

// ─── Trapezium badge (matches Introduction exactly) ───────────────────────────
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

// ─── Animation variants (taken directly from FeaturedProject) ─────────────────
const containerVariants = {
  hidden:  { opacity: 1 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.015 },
  },
}

const wordVariants = {
  hidden:  { color: '#313131', backgroundColor: '#313131', borderRadius: 24 },
  visible: { color: '#FBFFFE', backgroundColor: '#0C0D0D', borderRadius: 0 },
}

// ─── Component ────────────────────────────────────────────────────────────────
const TEXT =
  "I'm a senior computer science student with 3 years of experience building software applications across health and finance industry. These days, I'm focused on AI engineering and building products that put AI to practical use."

const WORDS = TEXT.split(' ')

export default function MoreIntroduction() {
  const pageRef = useRef(null)
  const isInView = useInView(pageRef, { once: true })

  return (
    <div ref={pageRef} className='bg-brand-black py-16 sm:py-20 lg:py-28 px-4'>
      <div className='max-w-[1200px] mx-auto flex flex-col items-center gap-y-16 sm:gap-y-20 lg:gap-y-24'>

        {/* ── Label ─────────────────────────────────────────────────────── */}
        <div className='flex flex-row items-center gap-[15px]'>
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1, scale: [0.95, 1.05, 1] } : { opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className='flex items-center justify-center leading-none'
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
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -8 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <div
              className='inline-flex items-center font-semibold text-[10px] sm:text-xs text-brand-white py-1 px-2 sm:py-1.5 sm:px-2.5 rounded-[12px] whitespace-nowrap'
              style={{ outline: '1px solid #FBFFFE' }}
            >
              More Introduction
            </div>
          </motion.div>
        </div>

        {/* ── Animated text ─────────────────────────────────────────────── */}
        <motion.p
          className='font-bold text-[28px] sm:text-[40px] lg:text-[56px] max-w-[1142px] w-full'
          style={{ lineHeight: 1.6 }}
          variants={containerVariants}
          initial='hidden'
          whileInView='visible'
          viewport={{ once: true }}
        >
          {WORDS.map((word, i) => (
            <motion.span key={i} variants={wordVariants}>
              {word + ' '}
            </motion.span>
          ))}
        </motion.p>

      </div>
    </div>
  )
}
