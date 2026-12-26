'use client'
import React, { useRef } from 'react'
import { motion, useInView } from 'motion/react'
import Image from 'next/image'
import { Images } from '@/assets/png'

// Trapezium shape SVG rendered inline at exact pixel dimensions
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

const Introduction = () => {
  const pageRef = useRef(null)
  const isInView = useInView(pageRef, { once: true })

  return (
    <div ref={pageRef} className='bg-brand-black py-16 sm:py-20 lg:py-24 px-4' id='introduction'>
      <div className='max-w-[1200px] mx-auto flex flex-col items-center gap-y-16 sm:gap-y-20 lg:gap-y-36'>

        {/* Label */}
        <div className='flex flex-row items-center gap-[15px]'>
          <motion.div initial={{ opacity: 0 }} animate={isInView ? { opacity: 1, scale: [0.95, 1.05, 1] } : { opacity: 0 }} transition={{ duration: 0.3, ease: 'easeOut' }}>
            <TrapeziumBadge fill='#D64045' w={41} h={36}>
              <span style={{ fontWeight: 700, fontSize: 14, color: '#0C0D0D' }}>1</span>
            </TrapeziumBadge>
          </motion.div>
          <motion.div initial={{ opacity: 0, width: 0 }} animate={isInView ? { opacity: 1, width: 'auto' } : { opacity: 0, width: 0 }} transition={{ duration: 0.4, delay: 0.3 }} style={{ overflow: 'hidden' }}>
            <span className='font-semibold text-xs text-[#FBFFFE] py-1.5 px-2.5 rounded-[12px] border border-[#FBFFFE] whitespace-nowrap'>
              Introduction
            </span>
          </motion.div>
        </div>

        {/* Two equal 50/50 columns */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '95px', width: '100%' }} className='flex-col sm:grid'>

          {/* Left col — photo right-aligned so it sits at the grid center */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-start' }}>
            <Image src={Images.Emann} alt='Emmanuel Sunday' width={316} height={271}
              className='w-[200px] sm:w-[260px] lg:w-[316px] h-auto object-cover object-top' />
          </div>

          {/* Right col — text */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 69 }}>

            {/* Heading: badge inline, vertically centred with first-line cap-height */}
            <h1 className='font-champBlack text-[28px] sm:text-[36px] lg:text-[48px] text-[#FBFFFE]' style={{ lineHeight: 1.3 }}>
              <span style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 8, transform: 'translateY(-8%)' }}>
                <TrapeziumBadge fill='#0496FF' w={43} h={38}>
                  <DiamondsFour />
                </TrapeziumBadge>
              </span>
              I&apos;m Emmanuel Sunday, my job is quirky
            </h1>

            {/* Body */}
            <p className='text-[#FDF9F0] text-sm sm:text-base lg:text-xl' style={{ lineHeight: 1.5, maxWidth: 462 }}>
              I&apos;m really just the guy who ensures the gap between what customers want in a product
              and the engineering behind it is solid. I build web applications, mobile applications,
              AI agents, etc. A lot of people like to call me &ldquo;the product engineer.&rdquo;
            </p>

          </div>
        </div>

      </div>
    </div>
  )
}

export default Introduction
