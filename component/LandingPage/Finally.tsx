'use client'
import React, { useRef, useState, useLayoutEffect } from 'react'
import { motion, useInView, useScroll, useTransform } from 'motion/react'
import { Hashtag, Zoom } from '@/assets/svg'

// ─── Trapezium badge (same as IntroLabel) ─────────────────────────────────────
const TrapeziumBadge = ({ children }: { children: React.ReactNode }) => (
  <span style={{ position: 'relative', display: 'inline-block', width: 41, height: 36, flexShrink: 0 }}>
    <svg viewBox='0 0 180 176' fill='none' xmlns='http://www.w3.org/2000/svg'
      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
      preserveAspectRatio='none'>
      <path d='M0 18C0 8.05887 8.05887 0 18 0L130.717 0C137.844 0 144.301 4.20612 147.181 10.7261L177.804 80.0417C179.841 84.6522 179.851 89.9054 177.833 94.5239L147.159 164.708C144.294 171.264 137.819 175.5 130.666 175.5H18C8.05886 175.5 0 167.441 0 157.5V18Z' fill='#FBFFFE' />
    </svg>
    <span style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '73%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {children}
    </span>
  </span>
)

// ─── Right-pointing arrow chip ────────────────────────────────────────────────
const ArrowChip = ({
  color,
  children,
  className = '',
  style = {},
}: {
  color: string
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}) => (
  <span className={`relative inline-flex items-center ${className}`} style={style}>
    <svg
      viewBox='0 0 226 67'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      className='absolute inset-0 w-full h-full'
      preserveAspectRatio='none'
    >
      <path
        d='M0 6C0 2.686 2.686 0 6 0H186L226 33.5L186 67H6C2.686 67 0 64.314 0 61V6Z'
        fill={color}
        stroke='#3D3D3D'
        strokeWidth='1'
      />
    </svg>
    <span
      className='relative z-10 font-sans font-bold text-brand-black whitespace-nowrap'
      style={{ fontSize: 'clamp(14px, 1.6vw, 24px)', paddingLeft: '18%', paddingRight: '22%' }}
    >
      {children}
    </span>
  </span>
)

// ─── Component ────────────────────────────────────────────────────────────────
const Finally = () => {
  const pageRef    = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const humanRef   = useRef<HTMLSpanElement>(null)
  const productRef = useRef<HTMLSpanElement>(null)
  const theRef     = useRef<HTMLSpanElement>(null)

  const isInView = useInView(pageRef, { once: true })

  const { scrollYProgress } = useScroll({
    target: pageRef,
    offset: ['start end', 'end start'],
  })

  const [hashPos,  setHashPos]  = useState({ top: 0, left: 0 })
  const [zoomPos,  setZoomPos]  = useState({ top: 0, left: 0 })
  const [frontPos, setFrontPos] = useState({ top: 0, left: 0 })
  const [theLeft,  setTheLeft]  = useState(0)

  const sz      = 'clamp(56px, 6vw, 88px)'
  const chipH   = 'clamp(42px, 4.8vw, 67px)'
  const chipW   = 'clamp(140px, 15vw, 226px)'

  useLayoutEffect(() => {
    const measure = () => {
      if (!containerRef.current || !humanRef.current || !productRef.current || !theRef.current) return
      const base    = containerRef.current.getBoundingClientRect()
      const human   = humanRef.current.getBoundingClientRect()
      const product = productRef.current.getBoundingClientRect()
      const the     = theRef.current.getBoundingClientRect()

      const stickerPx = Math.min(88, window.innerWidth * 0.06)

      setHashPos({
        left: human.left - base.left,
        top:  human.top  - base.top - stickerPx * 0.6,
      })
      setZoomPos({
        left: human.right - base.left - stickerPx * 0.3,
        top:  human.top   - base.top  - stickerPx * 0.9,
      })
      setFrontPos({
        left: product.left - base.left,
        top:  product.top  - base.top - product.height * 0.3,
      })
      setTheLeft(the.left - base.left)
    }

    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  return (
    <div className='bg-brand-black'>
      <motion.div
        ref={pageRef}
        id='finally'
        className='relative bg-brand-black overflow-hidden min-h-screen flex flex-col items-center justify-center gap-6 px-4 py-20'
        style={{
          borderTopLeftRadius:  useTransform(scrollYProgress, [0, 0.067, 0.134, 0.2, 0.4], [72, 16, 16, 10.66, 0]),
          borderTopRightRadius: useTransform(scrollYProgress, [0, 0.067, 0.134, 0.2, 0.4], [72, 16, 16, 10.66, 0]),
          y: useTransform(scrollYProgress, [0, 0.134, 0.3, 0.4], [0, -100, -40, 0]),
        }}
      >
        {/* ── Section label (badge 6, non-sticky) ───────────────────────── */}
        <motion.div
          className='flex flex-row items-center gap-[15px]'
          initial={{ opacity: 0, y: 10 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          <TrapeziumBadge>
            <span style={{ fontWeight: 700, fontSize: 14, color: '#0C0D0D' }}>6</span>
          </TrapeziumBadge>
          <div className='inline-flex items-center font-semibold text-xs text-[#FBFFFE] py-1.5 px-2.5 rounded-[12px] whitespace-nowrap' style={{ outline: '1px solid #FBFFFE' }}>
            Finally
          </div>
        </motion.div>

        {/* ── Headline composition ───────────────────────────────────────── */}
        <div ref={containerRef} className='relative w-full'>

          {/* Headline text — unbroken, centered, text never touched */}
          <motion.p
            className='font-champBlack text-brand-white text-center w-full relative'
            style={{ fontSize: 'clamp(32px, 7.2vw, 88px)', lineHeight: 1.2, zIndex: 10 }}
            initial={{ opacity: 0, y: 16 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <span ref={theRef}>The</span> <span ref={humanRef}>human</span> behind<br />
            the working <span ref={productRef}>pr</span>oduct.
          </motion.p>

          {/* Hashtag — above line 1, bottom slightly overlapping cap height, behind text */}
          <motion.div
            className='absolute flex items-center justify-center rounded-full border border-[#242525] pointer-events-none'
            style={{
              width: sz,
              height: sz,
              backgroundColor: '#0496FF',
              top:  hashPos.top,
              left: hashPos.left,
              zIndex: 1,
            }}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.45, delay: 0.3, type: 'spring', stiffness: 180 }}
          >
            <Hashtag style={{ width: '66%', height: '66%' }} />
          </motion.div>

          {/* Zoom — above text, near right edge of "human" */}
          <motion.div
            className='absolute flex items-center justify-center rounded-[14px] pointer-events-none'
            style={{
              width: sz,
              height: sz,
              backgroundColor: '#D64045',
              top:  zoomPos.top,
              left: zoomPos.left,
              zIndex: 20,
            }}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.45, delay: 0.45, type: 'spring', stiffness: 180 }}
          >
            <Zoom style={{ width: '90%', height: '90%' }} />
          </motion.div>

          {/* Frontend chip — overlapping "product", slightly above */}
          <motion.div
            className='absolute pointer-events-none'
            style={{
              height: chipH,
              width:  chipW,
              top:  frontPos.top,
              left: frontPos.left,
              zIndex: 20,
            }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.4, delay: 0.6 }}
          >
            <ArrowChip color='#FFBC42' className='w-full h-full'>Product</ArrowChip>
          </motion.div>
        </div>

        {/* ── Backend (absolute left:0) + Product (below "product" word), same row height */}
        <div className='w-full relative flex items-center -mt-10' style={{ height: chipH }}>
          <motion.div
            className='absolute'
            style={{ height: chipH, width: chipW, left: theLeft }}
            initial={{ opacity: 0, x: -20 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.7 }}
          >
            <ArrowChip color='#73A580' className='w-full h-full'>Backend</ArrowChip>
          </motion.div>

          <motion.div
            className='absolute'
            style={{ height: chipH, width: chipW, left: frontPos.left - 80 }}
            initial={{ opacity: 0, x: 20 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.8 }}
          >
            <ArrowChip color='#0496FF' className='w-full h-full'>Frontend</ArrowChip>
          </motion.div>
        </div>

        {/* ── Subtext ────────────────────────────────────────────────────── */}
        <motion.p
          className='font-sans text-[#FDF9F0] text-center text-sm sm:text-base lg:text-xl max-w-[462px] leading-relaxed'
          initial={{ opacity: 0, y: 10 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.9 }}
        >
          Ideas are easier to turn into prototypes than ever. But making them useful, reliable, and ready for real people takes more than a few prompts. That&apos;s the kind of work I enjoy.
        </motion.p>

        {/* ── Contact buttons ────────────────────────────────────────────── */}
        <motion.div
          className='flex flex-wrap gap-3 justify-center'
          initial={{ opacity: 0, y: 10 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 1.0 }}
        >
          <a
            href='mailto:ebubesunday16@gmail.com'
            className='bg-primary text-brand-black font-sans font-bold text-sm py-3 px-6 rounded-full hover:opacity-90 transition-opacity'
          >
            Get In Touch
          </a>
          <a
            href='https://www.linkedin.com/in/emannsunday/'
            target='_blank'
            rel='noopener noreferrer'
            className='border border-brand-white/30 text-brand-white font-sans font-bold text-sm py-3 px-6 rounded-full hover:border-brand-white/60 transition-colors'
          >
            LinkedIn
          </a>
          <a
            href='https://wa.me/2348054730811'
            target='_blank'
            rel='noopener noreferrer'
            className='border border-brand-white/30 text-brand-white font-sans font-bold text-sm py-3 px-6 rounded-full hover:border-brand-white/60 transition-colors'
          >
            WhatsApp
          </a>
        </motion.div>

      </motion.div>
    </div>
  )
}

export default Finally
