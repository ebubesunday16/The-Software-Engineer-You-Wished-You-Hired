'use client'
import { Hashtag, PinkPattern } from '@/assets/svg'
import { motion, useScroll, useSpring, useTransform } from 'motion/react'
import { useRef } from 'react'

const TheThingBuilding = () => {
  const pageRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: pageRef,
    offset: ['start end', 'end start'],
  })

  const spring = { stiffness: 160, damping: 28, mass: 0.9 }

  // Border radius shrinks from pill → card as it enters view
  const cardRadius = useSpring(
    useTransform(scrollYProgress, [0, 0.35], [120, 36]),
    spring
  )

  // Quote fades + slides up
  const quoteOpacity = useTransform(scrollYProgress, [0.15, 0.35], [0, 1])
  const quoteY = useSpring(useTransform(scrollYProgress, [0.15, 0.35], [32, 0]), spring)

  return (
    <div className='bg-brand-black pt-16 pb-16 overflow-hidden' ref={pageRef}>
      <div className='px-4 sm:px-8 lg:px-12 max-w-[1200px] mx-auto'>
        <motion.div
          className='relative overflow-hidden w-full'
          style={{ borderRadius: cardRadius, backgroundColor: '#EBA0A2' }}
        >
          {/* Pink pattern */}
          <PinkPattern
            className='absolute inset-0 w-full h-full'
            preserveAspectRatio='xMidYMid slice'
          />

          {/* Content */}
          <div className='relative z-10 flex flex-col items-center justify-between gap-y-8 min-h-[360px] sm:min-h-[500px] lg:min-h-[620px] px-6 sm:px-12 lg:px-16 py-10 sm:py-14 lg:py-16'>

            {/* Label */}
            <div className='text-center'>
              <p className='font-semibold text-sm sm:text-base text-black leading-snug'>
                The thing about building:<br />
                Making it scalable is the actual job
              </p>
            </div>

            {/* Quote */}
            <motion.p
              className='font-champBlack text-black text-center text-[26px] sm:text-[38px] lg:text-[48px] leading-tight max-w-[800px]'
              style={{ opacity: quoteOpacity, y: quoteY }}
            >
              Building a product means thinking beyond what works to what could go wrong
            </motion.p>

            {/* Hashtag — bottom right, red circle */}
            <div className='w-full flex justify-end'>
              <div className='flex items-center justify-center w-[72px] h-[72px] sm:w-[120px] sm:h-[120px] lg:w-[176px] lg:h-[176px] bg-secondary rounded-full border border-[#242525]'>
                <Hashtag className='w-[48px] h-[48px] sm:w-[80px] sm:h-[80px] lg:w-[116px] lg:h-[116px] [&_path]:fill-[#141414] [&_rect]:fill-[#141414]' />
              </div>
            </div>

          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default TheThingBuilding
