'use client'
import React, { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring, useInView, MotionValue } from 'motion/react'
import Image from 'next/image'
import { Images } from '@/assets/png'

const TrapeziumBadge = ({ fill, w, h, children }: { fill: string; w: number; h: number; children: React.ReactNode }) => (
  <span style={{ position: 'relative', display: 'inline-block', width: w, height: h, flexShrink: 0 }}>
    <svg viewBox='0 0 180 176' fill='none' xmlns='http://www.w3.org/2000/svg'
      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} preserveAspectRatio='none'>
      <path d='M0 18C0 8.05887 8.05887 0 18 0L130.717 0C137.844 0 144.301 4.20612 147.181 10.7261L177.804 80.0417C179.841 84.6522 179.851 89.9054 177.833 94.5239L147.159 164.708C144.294 171.264 137.819 175.5 130.666 175.5H18C8.05886 175.5 0 167.441 0 157.5V18Z' fill={fill} />
    </svg>
    <span style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '73%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {children}
    </span>
  </span>
)

const DiamondsFour = () => (
  <svg width='14' height='14' viewBox='0 0 23 23' fill='none' xmlns='http://www.w3.org/2000/svg'>
    <rect x='8.5' y='0.5'  width='5.5' height='5.5' rx='0.5' fill='#0C0D0D' transform='rotate(45 11.25 3.25)'  />
    <rect x='8.5' y='16'   width='5.5' height='5.5' rx='0.5' fill='#0C0D0D' transform='rotate(45 11.25 18.75)' />
    <rect x='16'  y='8.5'  width='5.5' height='5.5' rx='0.5' fill='#0C0D0D' transform='rotate(45 18.75 11.25)' />
    <rect x='0.5' y='8.5'  width='5.5' height='5.5' rx='0.5' fill='#0C0D0D' transform='rotate(45 3.25 11.25)'  />
  </svg>
)

// ─── AnimatedWord ──────────────────────────────────────────────────────────────
// useTransform lives here — inside a component — hook count is always fixed.
function AnimatedWord({
  word,
  smooth,
  start,
  end,
  revealColor = '#FBFFFE',
}: {
  word: string
  smooth: MotionValue<number>
  start: number
  end: number
  revealColor?: string
}) {
  const progress = useTransform(smooth, [start, end], [0, 1])

  const color = useTransform(
    progress,
    [0,         0.4,       0.41,      0.72,      1          ],
    ['#313131', '#313131', '#686a6a', '#686a6a', revealColor]
  )
  const bg = useTransform(
    progress,
    [0,         0.4,       0.41,      1         ],
    ['#313131', '#313131', '#0C0D0D', '#0C0D0D' ]
  )
  const radius = useTransform(
    progress,
    [0,      0.01,    0.4,     0.41  ],
    ['24px', '24px',  '24px',  '3px' ]
  )

  return (
    <motion.span
      style={{
        display: 'inline-block',
        verticalAlign: 'baseline',
        color,
        backgroundColor: bg,
        borderRadius: radius,
        paddingLeft: '0.05em',
        paddingRight: '0.05em',
        marginRight: '0.22em',
        lineHeight: 1,
      }}
    >
      {word}
    </motion.span>
  )
}

// ─── Static word ranges (plain data, no hooks) ────────────────────────────────
const H1_TEXT  = "I'm Emmanuel Sunday, my job is the product."
const DESC_TEXT = "I'm really just the guy who ensures the gap between what customers want in a product and the engineering behind it is solid. I build web applications, mobile applications, AI agents, etc. A lot of people like to call me \"the product engineer.\""

const H1_WORDS   = H1_TEXT.split(' ')
const DESC_WORDS = DESC_TEXT.split(' ')
const ALL_WORDS  = [...H1_WORDS, ...DESC_WORDS]
const TOTAL      = ALL_WORDS.length
const WAVE       = 0.4

const WORD_RANGES = ALL_WORDS.map((_, i) => {
  const centre = i / (TOTAL - 1)
  return {
    start: Math.max(0, centre - WAVE / 2),
    end:   Math.min(1, centre + WAVE / 2),
  }
})

const H1_RANGES   = WORD_RANGES.slice(0, H1_WORDS.length)
const DESC_RANGES = WORD_RANGES.slice(H1_WORDS.length)

// ─── Component ────────────────────────────────────────────────────────────────
const Introduction = () => {
  const pageRef = useRef<HTMLDivElement>(null)
  const isInView = useInView(pageRef, { once: true })

  const { scrollYProgress } = useScroll({
    target: pageRef,
    offset: ['start 0.9', 'end 0.2'],
  })

  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 22, mass: 0.5 })

  return (
    <div ref={pageRef} className='bg-brand-black py-16 sm:py-20 lg:py-24 px-4' id='introduction'>
      <div className='max-w-[1100px] mx-auto flex flex-col items-center gap-y-16 sm:gap-y-20 lg:gap-y-36'>

        {/* Label */}
        <div className='flex flex-row items-center gap-[15px]'>
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1, scale: [0.95, 1.05, 1] } : { opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className='flex items-center justify-center leading-none'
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
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -8 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <div className='inline-flex items-center font-semibold text-[10px] sm:text-xs text-[#FBFFFE] py-1 px-2 sm:py-1.5 sm:px-2.5 rounded-[12px] whitespace-nowrap' style={{ outline: '1px solid #FBFFFE' }}>
              Introduction
            </div>
          </motion.div>
        </div>

        {/* Grid */}
        <div className='w-full flex flex-col sm:grid sm:grid-cols-2 gap-y-8 sm:gap-x-[95px]'>

          {/* Photo */}
          <div className='w-full sm:flex sm:justify-end sm:items-start'>
            <Image
              src={Images.Emann}
              alt='Emmanuel Sunday'
              width={316}
              height={271}
              className='w-full sm:w-[220px] lg:w-[280px] h-auto object-cover object-top'
            />
          </div>

          {/* Text */}
          <div className='w-full flex flex-col items-start gap-3 sm:gap-4 lg:gap-6'>

            {/* Heading */}
            <h1 className='font-champBlack text-[24px] sm:text-[36px] lg:text-[48px]' style={{ lineHeight: 1.1 }}>
              <span className='inline-block sm:hidden' style={{ verticalAlign: 'middle', marginRight: 6, transform: 'translateY(-8%)' }}>
                <TrapeziumBadge fill='#0496FF' w={26} h={22}><DiamondsFour /></TrapeziumBadge>
              </span>
              <span className='hidden sm:inline-block' style={{ verticalAlign: 'middle', marginRight: 8, transform: 'translateY(-8%)' }}>
                <TrapeziumBadge fill='#0496FF' w={43} h={38}><DiamondsFour /></TrapeziumBadge>
              </span>
              {H1_WORDS.map((word, i) => (
                <AnimatedWord
                  key={i}
                  word={word}
                  smooth={smooth}
                  start={H1_RANGES[i].start}
                  end={H1_RANGES[i].end}
                  revealColor='#FBFFFE'
                />
              ))}
            </h1>

            {/* Description */}
            <p className='text-xs sm:text-sm lg:text-base' style={{ lineHeight: 1.6, maxWidth: 462 }}>
              {DESC_WORDS.map((word, i) => (
                <AnimatedWord
                  key={i}
                  word={word}
                  smooth={smooth}
                  start={DESC_RANGES[i].start}
                  end={DESC_RANGES[i].end}
                  revealColor='#FDF9F0'
                />
              ))}
            </p>

          </div>
        </div>
      </div>
    </div>
  )
}

export default Introduction
