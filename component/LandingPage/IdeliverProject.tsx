'use client'
import { Images } from '@/assets/png'
import Image from 'next/image'
import React, { useRef, useState, useEffect } from 'react'
import { motion } from 'motion/react'
import { Link } from '@/assets/svg'

const IdeliverProject = (): React.ReactElement => {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const imageCount = 4

  const decisions = [
    "Took the product from zero — designed, built, and shipped the entire platform end-to-end, from UI design to production infrastructure.",
    "Set up the infrastructure to comfortably handle thousands of concurrent users — load balancing, caching, and deployment pipelines all in.",
    "Built stable HD video consultations between doctors and patients using Agora RTC, with graceful fallback handling for poor connections.",
    "Engineered secure pharmacy-to-patient transactions with Paystack — split payments, webhook-verified confirmations, and admin-gated payouts.",
    "Gave patients full ownership of their medical records — consultants request access, the patient approves, and every view is permanently logged.",
    "Turned a photo of a handwritten prescription into a matched shopping cart in seconds using a Groq vision model.",
    "Built driver assignment that never stalls — nearest driver gets the job, and if they decline the system moves to the next one automatically.",
  ]

  const otherWork = [
    "Five separate user experiences (customer, pharmacy, consultant, driver, admin) shipped from a single Next.js codebase.",
    "Real-time delivery tracking where the driver's live location streams directly to the customer — no polling.",
    "Admin roles configurable from a dashboard without touching code — permissions are data, not hardcoded checks.",
    "Pharmacy and consultant onboarding with document verification and automated approvals — no support ticket needed to go live.",
    "Platform analytics dashboard built for ops — order volume, revenue, and user metrics with time-range filters.",
  ]

  const description = "iDeliver connects customers across Nigeria to licensed pharmacies for medication delivery, telemedicine, and AI-powered prescription processing. Five user types run on one platform. I owned the NestJS backend, the PostgreSQL schema, and the Next.js web app."

  const splitDescription = description.split(' ')

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const handleScroll = () => {
      const itemWidth = el.scrollWidth / imageCount
      setActiveIndex(Math.round(el.scrollLeft / itemWidth))
    }
    el.addEventListener('scroll', handleScroll)
    return () => el.removeEventListener('scroll', handleScroll)
  }, [imageCount])

  const scrollToImage = (index: number) => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTo({ left: (el.scrollWidth / imageCount) * index, behavior: 'smooth' })
  }

  const containerVariants = {
    hidden: { opacity: 1 },
    visible: { opacity: 1, transition: { staggerChildren: 0.01 } },
  }

  const wordVariants = {
    hidden: { color: '#313131', backgroundColor: '#313131', borderRadius: 24 },
    visible: { color: '#fdf9f0', backgroundColor: '#141414', borderRadius: 0 },
  }

  const listVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.01,
        delayChildren: splitDescription.length * 0.01,
      },
    },
  }

  return (
    <div className='text-brand-white space-y-8 pb-32 max-w-[1100px] mx-auto' id='ideliver'>

      {/* Sticky title */}
      <div className='font-champBlack text-2xl sm:text-3xl lg:text-4xl sticky top-0 py-5 bg-brand-black z-10 px-4 flex justify-between items-center'>
        <p className='hidden sm:block'>iDeliver</p>
        <a href='https://ideliverdrugs.com' target='_blank' rel='noopener noreferrer' className='cursor-pointer ml-auto'>
          <Link />
        </a>
      </div>

      {/* Carousel */}
      <div className='px-4 w-full'>
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          viewport={{ once: true }}
          className='relative'
        >
          <div
            ref={scrollRef}
            className='flex gap-4 overflow-x-auto snap-x snap-mandatory -mx-4 px-4'
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}
          >
            {[Images.IdeliverProject1, Images.IdeliverProject2, Images.IdeliverProject3, Images.IdeliverProject4].map((image, index) => (
              <motion.div
                key={index}
                className='min-w-full sm:hidden snap-center'
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Image src={image} width={390} height={250} alt={`iDeliver screenshot ${index + 1}`} className='w-full rounded-2xl shadow-2xl' />
              </motion.div>
            ))}

            {[Images.SMIdeliverProject, Images.SMIdeliverProject2, Images.SMIdeliverProject3, Images.SMIdeliverProject4].map((image, index) => (
              <motion.div
                key={index}
                className='min-w-full hidden sm:block snap-center'
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Image src={image} width={1065} height={325} alt={`iDeliver screenshot ${index + 1}`} className='w-full rounded-2xl shadow-2xl' />
              </motion.div>
            ))}
          </div>

          <div className='flex justify-center gap-2 mt-6'>
            {Array.from({ length: imageCount }).map((_, index) => (
              <button
                key={index}
                onClick={() => scrollToImage(index)}
                className={`transition-all duration-300 rounded-full ${
                  activeIndex === index ? 'w-8 h-2 bg-brand-white' : 'w-2 h-2 bg-brand-white/30 hover:bg-brand-white/50'
                }`}
                aria-label={`Go to image ${index + 1}`}
              />
            ))}
          </div>
        </motion.div>
      </div>

      {/* Description + decisions */}
      <div className='flex flex-col sm:flex-row sm:items-start px-4 gap-8'>

        {/* Left col — overview */}
        <div className='space-y-4 flex-1 lg:sticky lg:top-12'>
          <p className='font-champBlack text-xl sm:text-2xl'>Health-Tech Delivery &amp; Telemedicine Platform</p>
          <motion.p
            className='text-sm sm:text-base'
            variants={containerVariants}
            initial='hidden'
            whileInView='visible'
            viewport={{ once: true }}
          >
            {splitDescription.map((word, i) => (
              <motion.span key={i} variants={wordVariants}>{word + ' '}</motion.span>
            ))}
          </motion.p>
        </div>

        {/* Right col — product decisions + other work */}
        <div className='space-y-6 flex-1'>

          <div className='space-y-4 sm:space-y-6'>
            <p className='text-sm sm:text-base font-semibold'>Key contributions:</p>
            <motion.ul
              className='space-y-4'
              variants={listVariants}
              initial='hidden'
              whileInView='visible'
              viewport={{ once: true }}
            >
              {decisions.map((item, i) => (
                <motion.li key={i} className='flex items-start gap-x-4 pl-4'>
                  <div className='rounded-full flex items-center justify-center text-sm sm:text-base bg-sky text-brand-black min-w-6 min-h-6 w-6 h-6 mt-1'>
                    {i + 1}
                  </div>
                  <motion.p
                    className='text-sm sm:text-[15px] text-brand-white'
                    variants={containerVariants}
                    initial='hidden'
                    whileInView='visible'
                    viewport={{ once: true }}
                  >
                    {item.split(' ').map((word, wi) => (
                      <motion.span key={wi} variants={wordVariants}>{word + ' '}</motion.span>
                    ))}
                  </motion.p>
                </motion.li>
              ))}
            </motion.ul>
          </div>

          <div className='space-y-4 sm:space-y-6'>
            <p className='text-sm sm:text-base font-semibold'>Also built:</p>
            <motion.ul
              className='space-y-4'
              variants={listVariants}
              initial='hidden'
              whileInView='visible'
              viewport={{ once: true }}
            >
              {otherWork.map((item, i) => (
                <motion.li key={i} className='flex items-start gap-x-4 pl-4'>
                  <div className='rounded-full flex items-center justify-center text-sm sm:text-base bg-pink text-brand-black min-w-6 min-h-6 w-6 h-6 mt-1'>
                    {i + 1}
                  </div>
                  <motion.p
                    className='text-sm sm:text-[15px] text-brand-white'
                    variants={containerVariants}
                    initial='hidden'
                    whileInView='visible'
                    viewport={{ once: true }}
                  >
                    {item.split(' ').map((word, wi) => (
                      <motion.span key={wi} variants={wordVariants}>{word + ' '}</motion.span>
                    ))}
                  </motion.p>
                </motion.li>
              ))}
            </motion.ul>
          </div>

        </div>
      </div>
    </div>
  )
}

export default IdeliverProject
