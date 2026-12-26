'use client'
import React, { useRef } from 'react'
import { motion, useInView } from 'motion/react'
import Image from 'next/image'
import { Images } from '@/assets/png'

const TrapeziumBadge = ({ fill, width, height, children }) => (
  <div style={{ position: 'relative', flexShrink: 0, width, height }}>
    <svg
      viewBox='0 0 180 176'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      preserveAspectRatio='none'
    >
      <path
        d='M0 18C0 8.05887 8.05887 0 18 0L130.717 0C137.844 0 144.301 4.20612 147.181 10.7261L177.804 80.0417C179.841 84.6522 179.851 89.9054 177.833 94.5239L147.159 164.708C144.294 171.264 137.819 175.5 130.666 175.5H18C8.05886 175.5 0 167.441 0 157.5V18Z'
        fill={fill}
      />
    </svg>
    <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '73%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {children}
    </div>
  </div>
)

const DiamondsFour = ({ size = 23 }) => (
  <svg width={size} height={size} viewBox='0 0 23 23' fill='none' xmlns='http://www.w3.org/2000/svg'>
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
      <div className='max-w-[1200px] mx-auto flex flex-col items-center gap-y-16 sm:gap-y-24 lg:gap-y-36'>

        {/* ── Label row ── */}
        <div className='flex flex-row items-center gap-[15px]'>
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1, scale: [0.95, 1.05, 1] } : { opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <TrapeziumBadge fill='#D64045' width={41} height={36}>
              <span style={{ fontWeight: 700, fontSize: 14, lineHeight: '19px', color: '#0C0D0D' }}>1</span>
            </TrapeziumBadge>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, width: 0 }}
            animate={isInView ? { opacity: 1, width: 'auto', scale: [0.95, 1.05, 1] } : { opacity: 0, width: 0 }}
            transition={{ duration: 0.4, delay: 0.3, ease: 'easeOut' }}
            style={{ overflow: 'hidden', flexShrink: 0 }}
          >
            <div
              className='whitespace-nowrap font-semibold text-xs sm:text-sm'
              style={{ padding: '7px 10px', border: '1px solid #FBFFFE', borderRadius: 12, color: '#FBFFFE' }}
            >
              Introduction
            </div>
          </motion.div>
        </div>

        {/* ── Content row — stacked on mobile, side-by-side on sm+ ── */}
        <div className='flex flex-col sm:flex-row items-start w-full gap-y-10 sm:gap-x-[60px] lg:gap-x-[95px]'>

          {/* Photo — full width on mobile, equal half on sm+ */}
          <div className='w-full sm:flex-1 sm:basis-0'>
            <Image
              src={Images.Emann}
              alt='Emmanuel Sunday'
              width={316}
              height={271}
              className='w-full sm:max-w-full h-auto object-cover object-top'
            />
          </div>

          {/* Text column — equal half on sm+ */}
          <div className='w-full sm:flex-1 sm:basis-0 flex flex-col items-start gap-10 sm:gap-12 lg:gap-[69px]'>

            {/* Heading block: badge inline at the start of the first line */}
            <div>
              {/*
                The badge sits as an inline-block before the heading text.
                We use a wrapping div with inline display so the badge
                flows with the first line of text naturally.
              */}
              <h1 className='font-champBlack text-[28px] sm:text-[36px] lg:text-[48px] leading-[1.25] text-[#FBFFFE]'>
                <span className='inline-block align-middle mr-2 mb-1'>
                  <TrapeziumBadge fill='#0496FF' width={38} height={34}>
                    <DiamondsFour size={17} />
                  </TrapeziumBadge>
                </span>
                I&apos;m Emmanuel Sunday, my job is quirky
              </h1>
            </div>

            {/* Body copy */}
            <p className='text-[#FDF9F0] text-sm sm:text-base lg:text-xl leading-[1.5] lg:leading-[24px] max-w-[462px]'>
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
