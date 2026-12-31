'use client'
import { Images } from '@/assets/png'
import Image from 'next/image'
import React, { useRef, useState, useEffect } from 'react'
import { motion } from 'motion/react'
import { Link } from '@/assets/svg'

const GGECLProject = (): React.ReactElement => {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const imageCount = 4

  const contributions = [
    "Designed and built the entire backend from zero — 40+ table schema, 25+ API modules, real-time infrastructure, payments, file storage, and production deployment, all as the sole backend engineer.",
    "Built a hierarchical course system with section → lesson → material structure, sequential lesson locking, automatic progress tracking, and a denormalised progress model that keeps dashboard queries to single-row lookups.",
    "Engineered a video progress system where every player ping is idempotent — watched seconds only increase, so a network blip or repeated call never corrupts a student's progress.",
    "Shipped a full XP and learning streak system: 10 levels, non-linear XP thresholds, daily watch time bucketing, and a streak that self-corrects on read if the student missed a day.",
    "Built dual-currency checkout with Stripe (USD) and Paystack (NGN), admin-managed exchange rates, promo codes, and price snapshots at purchase time so historical revenue is never affected by future price changes.",
    "Built a real-time chat system with Socket.IO — classroom and group room types, message replies, emoji reactions, mentions, file attachments, pinning, and soft-delete with audit reasons.",
    "Integrated LiveKit for live video sessions with scheduled → live → ended status transitions, served on a dedicated subdomain with its own nginx virtual host.",
    "Generated QR-coded PDF certificates on demand with pdf-lib, stored to Cloudflare R2, fully idempotent — re-requesting always returns the same PDF.",
  ]

  const alsoBuilt = [
    "AI customer support wasn't part of this scope — but a 13-achievement system was, covering student milestones and instructor performance, each triggering real-time activity notifications.",
    "Assignment and quiz modules with file uploads, due date enforcement, grading with feedback, and one-attempt-per-student enforcement at the DB level.",
    "Server-side presigned URL generation for Cloudflare R2 — the backend never touches raw file bytes, just validates type and size then issues a short-lived signed PUT URL.",
    "Automated deployment via GitHub Actions: SSH, git pull, docker compose down and back up — every push to main ships.",
    "Full Swagger documentation at /api-docs, BullMQ background job queues for async work, and Resend for transactional email.",
  ]

  const description = "GGECL LMS is a learning management platform serving students, instructors, and admins with course delivery, live sessions, assignments, quizzes, certificates, and payments. I was the sole backend engineer — NestJS, PostgreSQL via Prisma, Redis, Socket.IO, and Docker on a VPS I configured and deployed."

  const splitDescription = description.split(' ')

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const handleScroll = () => {
      setActiveIndex(Math.round(el.scrollLeft / (el.scrollWidth / imageCount)))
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
    <div className='text-brand-white space-y-8 pb-32 max-w-[1100px] mx-auto' id='ggecl'>

      {/* Sticky title */}
      <div className='font-champBlack text-2xl sm:text-3xl lg:text-4xl sticky top-0 py-5 bg-brand-black z-10 px-4 flex justify-between items-center'>
        <p className='block'><span className='sm:hidden'>GGECL</span><span className='hidden sm:inline'>GGECL LMS</span></p>
        <a href='https://lms.ggecl.com' target='_blank' rel='noopener noreferrer' className='cursor-pointer ml-auto'>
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
            {[Images.GgeclProject1, Images.GgeclProject2, Images.GgeclProject3, Images.GgeclProject4].map((image, index) => (
              <motion.div
                key={index}
                className='min-w-full sm:hidden snap-center'
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Image src={image} width={390} height={250} alt={`GGECL LMS screenshot ${index + 1}`} className='w-full rounded-2xl shadow-2xl' />
              </motion.div>
            ))}

            {[Images.SMGgeclProject, Images.SMGgeclProject2, Images.SMGgeclProject3, Images.SMGgeclProject4].map((image, index) => (
              <motion.div
                key={index}
                className='min-w-full hidden sm:block snap-center'
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Image src={image} width={1065} height={325} alt={`GGECL LMS screenshot ${index + 1}`} className='w-full rounded-2xl shadow-2xl' />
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

      {/* Description + contributions */}
      <div className='flex flex-col sm:flex-row sm:items-start px-4 gap-8'>

        {/* Left col */}
        <div className='space-y-4 flex-1 lg:sticky lg:top-12'>
          <p className='font-champBlack text-xl sm:text-2xl'>Learning Management System — NestJS · PostgreSQL · Socket.IO</p>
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

        {/* Right col */}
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
              {contributions.map((item, i) => (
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
              {alsoBuilt.map((item, i) => (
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

export default GGECLProject
