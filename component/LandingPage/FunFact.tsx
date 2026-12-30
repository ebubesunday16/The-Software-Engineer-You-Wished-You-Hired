'use client'
import { BluePattern, Hashtag } from '@/assets/svg'
import { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'motion/react'

// Slow drift: 0.00 → 0.35  (200px → 60px)
// Fast snap:  0.35 → 0.55  (60px → 0)
// Dwell:      0.55 → 1.00
//
// Mobile:  no margin, radius crushes to 0 when flush, card fills edge-to-edge
// Desktop: py-10 margin, radius holds at 36 all the way through

const SNAP_SPRING = { stiffness: 420, damping: 34, mass: 0.7 }

const FunFact = () => {
  const containerRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end end'],
  })

  const rawY = useTransform(
    scrollYProgress,
    [0,   0.35, 0.55],
    [200, 60,   0]
  )
  const y = useSpring(rawY, SNAP_SPRING)

  // Mobile only: radius crushes as card snaps into place
  const rawMobileRadius = useTransform(
    scrollYProgress,
    [0.35, 0.55],
    [36,   0]
  )
  const mobileRadius = useSpring(rawMobileRadius, SNAP_SPRING)

  // Exit overlay: fades to brand-black as section scrolls out
  const { scrollYProgress: exitProgress } = useScroll({
    target: containerRef,
    offset: ['end end', 'end start'],
  })
  const overlayOpacity = useTransform(exitProgress, [0, 0.6], [0, 1])

  return (
    <div ref={containerRef} className='h-[280vh]'>

      {/* Mobile: justify-end, card anchored to bottom, bleeds edge-to-edge     */}
      {/* Desktop: justify-center + py-10 so card floats with breathing room     */}
      <div className='h-screen sticky top-0 overflow-hidden flex flex-col justify-end lg:justify-center lg:py-10'>

        <motion.div className='w-full max-w-[1100px] mx-auto' style={{ y }}>

          {/* Mobile card — radius crushes to 0 when flush */}
          <motion.div
            className='lg:hidden relative overflow-hidden bg-primary w-full min-h-dvh'
            style={{ borderRadius: mobileRadius }}
          >
            <BluePattern className='absolute inset-0 w-full h-full' preserveAspectRatio='xMidYMid slice' />
            <div className='relative z-10 flex flex-col items-center justify-center gap-y-8 min-h-dvh px-6 sm:px-12 py-10 sm:py-14'>
              <p className='font-semibold text-sm sm:text-base text-black leading-snug text-center'>
                Here&apos;s a fun fact:<br />I close that gap
              </p>
              <p className='font-champBlack text-black text-center text-[28px] sm:text-[38px] leading-tight max-w-[800px]'>
                Products need to be understood, imagined, and engineered.
              </p>
              <div className='w-full flex justify-end'>
                <div className='flex items-center justify-center w-[72px] h-[72px] sm:w-[120px] sm:h-[120px] bg-primary rounded-full border border-[#242525]'>
                  <Hashtag className='w-[48px] h-[48px] sm:w-[80px] sm:h-[80px]' />
                </div>
              </div>
            </div>
            {/* Exit overlay */}
            <motion.div
              className='absolute inset-0 z-20 pointer-events-none'
              style={{ backgroundColor: '#0C0D0D', opacity: overlayOpacity }}
            />
          </motion.div>

          {/* Desktop card — radius stays at 36, height capped to respect py-10 margin */}
          <div
            className='hidden lg:flex relative overflow-hidden bg-primary w-full flex-col items-center justify-center gap-y-8'
            style={{ borderRadius: 36, height: 'calc(100dvh - 80px)' }}
          >
            <BluePattern className='absolute inset-0 w-full h-full' preserveAspectRatio='xMidYMid slice' />
            <div className='relative z-10 flex flex-col items-center justify-center gap-y-8 h-full px-16 py-10'>
              <p className='font-semibold text-base text-black leading-snug text-center'>
                Here&apos;s a fun fact:<br />I close that gap
              </p>
              <p className='font-champBlack text-black text-center text-[52px] leading-tight max-w-[800px]'>
                Products need to be understood, imagined, and engineered.
              </p>
              <div className='w-full flex justify-end'>
                <div className='flex items-center justify-center w-[140px] h-[140px] bg-primary rounded-full border border-[#242525]'>
                  <Hashtag className='w-[96px] h-[96px]' />
                </div>
              </div>
            </div>
            {/* Exit overlay */}
            <motion.div
              className='absolute inset-0 z-20 pointer-events-none'
              style={{ backgroundColor: '#0C0D0D', opacity: overlayOpacity }}
            />
          </div>

        </motion.div>
      </div>
    </div>
  )
}

export default FunFact
