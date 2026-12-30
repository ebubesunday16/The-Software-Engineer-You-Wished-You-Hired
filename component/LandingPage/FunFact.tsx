'use client'
import { BluePattern, Hashtag } from '@/assets/svg'
import { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'motion/react'

// Slow drift: 0.00 → 0.35  (200px → 60px, large range = feels slow)
// Fast snap:  0.35 → 0.55  (60px → 0, short range = feels fast) — happens at scroll midpoint
// Dwell:      0.55 → 1.00
const SNAP_SPRING = { stiffness: 420, damping: 34, mass: 0.7 }

const FunFact = () => {
  const containerRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end end'],
  })

  const rawY = useTransform(
    scrollYProgress,
    [0,    0.35, 0.55],
    [200,  60,   0]
  )
  const y = useSpring(rawY, SNAP_SPRING)

  const topRadius = 36

  return (
    <div ref={containerRef} className='h-[280vh]'>
      {/*
        Mobile:  justify-end, card anchored to bottom, bleeds to screen edge
        Desktop: justify-center with py-10 margin — card must NOT exceed that space
                 so we cap its height with max-h on lg, letting content shrink inside
      */}
      <div className='h-screen sticky top-0 overflow-hidden flex flex-col justify-end lg:justify-center lg:py-10'>

        <motion.div
          className='w-full max-w-[1100px] mx-auto'
          style={{ y }}
        >
          <motion.div
            className='relative overflow-hidden bg-primary w-full
                       min-h-dvh lg:min-h-0 lg:h-[calc(100dvh-80px)]'
            style={{
              borderRadius: topRadius,
            }}
          >
            <BluePattern
              className='absolute inset-0 w-full h-full'
              preserveAspectRatio='xMidYMid slice'
            />

            {/* Content shrinks vertically on lg to fit within the capped height */}
            <div className='relative z-10 flex flex-col items-center justify-between gap-y-6
                            h-full px-6 sm:px-12 lg:px-16 py-8 sm:py-12 lg:py-10'>
              <div className='text-center'>
                <p className='font-semibold text-sm sm:text-base text-black leading-snug'>
                  Here&apos;s a fun fact:<br />
                  I close that gap
                </p>
              </div>

              <p className='font-champBlack text-black text-center text-[28px] sm:text-[38px] lg:text-[52px] leading-tight max-w-[800px]'>
                Products need to be understood,{' '}
                imagined, and engineered.
              </p>

              <div className='w-full flex justify-end'>
                <div className='flex items-center justify-center
                                w-[72px] h-[72px] sm:w-[120px] sm:h-[120px] lg:w-[140px] lg:h-[140px]
                                bg-primary rounded-full border border-[#242525]'>
                  <Hashtag className='w-[48px] h-[48px] sm:w-[80px] sm:h-[80px] lg:w-[96px] lg:h-[96px]' />
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>

      </div>
    </div>
  )
}

export default FunFact
