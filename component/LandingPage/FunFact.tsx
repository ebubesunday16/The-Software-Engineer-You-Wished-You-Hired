'use client'
import { BluePattern, Hashtag } from '@/assets/svg'
import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'

// No springs — pure scroll-driven transforms to avoid jitter.
// "Fast snap" feel comes from easing: slow drift covers a large progress range
// for a small distance, snap covers a small range for the full distance.
//
// Y keyframes: ease-in shape approximated with extra stops
//   0.00 → 200px   (card below viewport)
//   0.20 → 160px   slow drift starts
//   0.35 → 80px    still drifting
//   0.45 → 20px    accelerating
//   0.55 → 0px     settled
//
// Mobile radius: 36 → 0 over same snap window
// Exit overlay:  0 → 1 as section scrolls out

const FunFact = () => {
  const containerRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end end'],
  })

  // Y — no spring, pure eased keyframes
  const y = useTransform(
    scrollYProgress,
    [0,    0.20,  0.35, 0.45, 0.55],
    [200,  160,   80,   20,   0]
  )

  // Mobile radius — crushes in sync with snap
  const mobileRadius = useTransform(
    scrollYProgress,
    [0.35, 0.45, 0.55],
    [36,   18,   0]
  )

  // Exit overlay
  const { scrollYProgress: exitProgress } = useScroll({
    target: containerRef,
    offset: ['end end', 'end start'],
  })
  const overlayOpacity = useTransform(exitProgress, [0, 0.6], [0, 1])

  return (
    <div ref={containerRef} className='h-[180vh]'>

      <div className='h-screen sticky top-0 overflow-hidden flex flex-col justify-end lg:justify-center lg:py-10'>

        <motion.div className='w-full max-w-[1100px] mx-auto' style={{ y }}>

          {/* Mobile card */}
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
            <motion.div
              className='absolute inset-0 z-20 pointer-events-none'
              style={{ backgroundColor: '#0C0D0D', opacity: overlayOpacity }}
            />
          </motion.div>

          {/* Desktop card */}
          <div
            className='hidden lg:flex relative overflow-hidden bg-primary w-full flex-col'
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
