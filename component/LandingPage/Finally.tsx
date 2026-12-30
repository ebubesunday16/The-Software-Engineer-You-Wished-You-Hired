'use client'
import React, { useRef } from 'react'
import { motion, useInView, useScroll, useTransform } from 'motion/react'
import { Hashtag, Zoom } from '@/assets/svg'

// ─── Arrow label (trapezium pointing right) ───────────────────────────────────
const ArrowLabel = ({
  color,
  children,
}: {
  color: string
  children: React.ReactNode
}) => (
  <div
    className='relative inline-flex items-center justify-center font-bold text-brand-black select-none'
    style={{ fontSize: 'clamp(14px, 1.6vw, 22px)' }}
  >
    <svg
      viewBox='0 0 226 67'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      className='absolute inset-0 w-full h-full'
      preserveAspectRatio='none'
    >
      <path
        d='M0 6C0 2.68629 2.68629 0 6 0H186L226 33.5L186 67H6C2.68629 67 0 64.3137 0 61V6Z'
        fill={color}
        stroke='#3D3D3D'
        strokeWidth='1'
      />
    </svg>
    <span className='relative z-10 pl-5 pr-10'>{children}</span>
  </div>
)

// ─── Component ────────────────────────────────────────────────────────────────
const Finally = () => {
  const pageRef = useRef(null)
  const isInView = useInView(pageRef, { once: true })

  const { scrollYProgress } = useScroll({
    target: pageRef,
    offset: ['start end', 'end start'],
  })

  return (
    <div className='bg-brand-black'>
      <motion.div
        ref={pageRef}
        id='finally'
        className='relative bg-brand-black overflow-hidden min-h-screen flex flex-col items-center justify-center px-4 py-20 gap-10'
        style={{
          borderTopLeftRadius: useTransform(scrollYProgress, [0, 0.067, 0.134, 0.2, 0.4], [72, 16, 16, 10.66, 0]),
          borderTopRightRadius: useTransform(scrollYProgress, [0, 0.067, 0.134, 0.2, 0.4], [72, 16, 16, 10.66, 0]),
          y: useTransform(scrollYProgress, [0, 0.134, 0.3, 0.4], [0, -100, -40, 0]),
        }}
      >
        {/* ── Headline block ─────────────────────────────────────────────── */}
        <div className='relative w-full max-w-[1044px] flex flex-col items-center'>

          {/* Floating stickers — positioned relative to headline */}
          {/* Hashtag circle */}
          <motion.div
            className='absolute z-10 flex items-center justify-center rounded-full border border-[#242525]'
            style={{
              width: 'clamp(56px, 6vw, 88px)',
              height: 'clamp(56px, 6vw, 88px)',
              backgroundColor: '#0496FF',
              top: '-8%',
              left: '44%',
            }}
            initial={{ opacity: 0, scale: 0.6, y: -10 }}
            animate={isInView ? { opacity: 1, scale: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2, type: 'spring', stiffness: 200 }}
          >
            <Hashtag style={{ width: '66%', height: '66%' }} />
          </motion.div>

          {/* Zoom sticker */}
          <motion.div
            className='absolute z-10 flex items-center justify-center rounded-[14px]'
            style={{
              width: 'clamp(56px, 6vw, 88px)',
              height: 'clamp(56px, 6vw, 88px)',
              backgroundColor: '#D64045',
              top: '-10%',
              left: '54%',
            }}
            initial={{ opacity: 0, scale: 0.6, y: -10 }}
            animate={isInView ? { opacity: 1, scale: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.35, type: 'spring', stiffness: 200 }}
          >
            <Zoom style={{ width: '90%', height: '90%' }} />
          </motion.div>

          {/* Headline */}
          <motion.h2
            className='font-champBlack text-brand-white text-center relative z-0'
            style={{ fontSize: 'clamp(36px, 7.5vw, 88px)', lineHeight: 1.2 }}
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            The human behind<br />
            {/* "Frontend" label floats inline on the third line */}
            <span className='relative inline-block'>
              the working{' '}
              <span className='relative inline-block'>
                <span className='relative z-0'>pr</span>
                <span
                  className='absolute z-10'
                  style={{
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-130%, -50%)',
                    pointerEvents: 'none',
                  }}
                >
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={isInView ? { opacity: 1, x: 0 } : {}}
                    transition={{ duration: 0.5, delay: 0.5 }}
                  >
                    <ArrowLabel color='#FFBC42'>Frontend</ArrowLabel>
                  </motion.div>
                </span>
                oduct.
              </span>
            </span>
          </motion.h2>

          {/* Backend + Product labels row */}
          <div className='relative w-full flex justify-between items-center mt-2 sm:mt-4 px-0'>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.6 }}
            >
              <ArrowLabel color='#73A580'>Backend</ArrowLabel>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.7 }}
            >
              <ArrowLabel color='#0496FF'>Product</ArrowLabel>
            </motion.div>
          </div>
        </div>

        {/* ── Subtext ────────────────────────────────────────────────────── */}
        <motion.p
          className='text-[#FDF9F0] text-center text-sm sm:text-base lg:text-xl max-w-[462px] leading-relaxed'
          initial={{ opacity: 0, y: 10 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          Ideas are easier to turn into prototypes than ever. But making them useful, reliable, and ready for real people takes more than a few prompts. That&apos;s the kind of work I enjoy.
        </motion.p>

        {/* ── Contact buttons ────────────────────────────────────────────── */}
        <motion.div
          className='flex flex-wrap gap-3 justify-center'
          initial={{ opacity: 0, y: 10 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 1 }}
        >
          <a
            href='mailto:ebubesunday16@gmail.com'
            className='bg-primary text-brand-black font-bold text-sm py-3 px-6 rounded-full hover:opacity-90 transition-opacity'
          >
            Get In Touch
          </a>
          <a
            href='https://www.linkedin.com/in/emannsunday/'
            target='_blank'
            rel='noopener noreferrer'
            className='border border-brand-white/30 text-brand-white font-bold text-sm py-3 px-6 rounded-full hover:border-brand-white/60 transition-colors'
          >
            LinkedIn
          </a>
          <a
            href='https://wa.me/2348054730811'
            target='_blank'
            rel='noopener noreferrer'
            className='border border-brand-white/30 text-brand-white font-bold text-sm py-3 px-6 rounded-full hover:border-brand-white/60 transition-colors'
          >
            WhatsApp
          </a>
        </motion.div>

      </motion.div>
    </div>
  )
}

export default Finally
