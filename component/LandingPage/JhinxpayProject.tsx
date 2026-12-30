'use client'
import { Images } from '@/assets/png'
import Image from 'next/image'
import React, { useRef, useState, useEffect } from 'react'
import { motion } from 'motion/react'

const JhinxpayProject = (): React.ReactElement => {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const imageCount = 4

  const contributions = [
    "Joined as primary backend engineer and migrated the entire codebase from flat MVC to Domain-Driven Design — 18 domain modules shipped across 5 months without breaking the live v1 API.",
    "Built the crypto trading engine end-to-end: buy, sell, swap, send, and receive flows against a custody layer, with live CoinGecko rates, configurable margins, PIN authorization, and six background tasks keeping everything in sync.",
    "Engineered a double-entry ledger for all crypto balances — every debit and credit recorded with full auditability, reconciled hourly against the custody provider with email alerts on mismatch.",
    "Designed a tiered KYC system with NIN + selfie verification and BVN consent flow, an append-only decision audit trail, and admin tooling to approve, reject, or request resubmission with a full history per user.",
    "Built an AI-powered customer support system with RAG (pgvector + Gemini embeddings), confidence-scored responses, automatic escalation to live agents, and real-time Socket.IO chat backed by Redis pub-sub.",
    "Implemented PIN-based transaction security with Argon2id hashing, rate limiting across IP and user dimensions, lockout after failed attempts, and HMAC transaction fingerprinting to prevent replay attacks.",
    "Shipped a full-stack admin RBAC system with 100+ granular permissions, dynamic DB-backed roles, per-admin overrides, and a feature flag layer that lets ops pause any platform feature without a deployment.",
  ]

  const alsoBuilt = [
    "Fiat wallet with Flutterwave deposits and withdrawals, tiered fee schedule, Fernet-encrypted bank account storage, and webhook idempotency to handle duplicate events safely.",
    "Gift card buy and sell with two-phase atomic purchases, stale intent recovery to refund failed orders automatically, and a crash-safe idempotency fix that closed a potential double-spend.",
    "In-game top-up catalog synced from an external provider, with live NGN/USD pricing sourced from the platform's own crypto rates and a provider migration completed with zero downtime.",
    "Multi-channel notification dispatch (push, email, SMS, in-app, WebSocket) with per-user preferences and admin broadcast tooling.",
    "Influencer referral system with campaign lifecycle management, configurable bonus rules, a separate influencer portal with its own auth, and an hourly task to auto-close expired campaigns.",
    "Containerised the full stack with Docker, configured GitHub Actions for deployment, and maintained a linear Alembic migration chain across 118 migrations.",
  ]

  const description = "JhinxPay is a Nigerian fintech platform — Flutter mobile app backed by a FastAPI/PostgreSQL backend — covering crypto trading, fiat wallets, gift cards, game top-ups, and telemedicine consultations. I joined as the primary backend engineer and owned the architecture, all new feature domains, and the production infrastructure."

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
    <div className='text-brand-white space-y-8 pb-32 max-w-[1100px] mx-auto' id='jhinxpay'>

      {/* Sticky title */}
      <div className='font-champBlack text-2xl sm:text-3xl lg:text-4xl sticky top-0 py-5 bg-brand-black z-10 px-4 flex justify-between items-center'>
        <p className='hidden sm:block'>JhinxPay</p>
        <span className='text-sm font-sans font-normal text-brand-white/40 ml-auto hidden sm:block'>Private — NDA</span>
        <span className='text-sm font-sans font-normal text-brand-white/40 ml-auto sm:hidden'>Private</span>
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
            {[Images.JhinxpayProject1, Images.JhinxpayProject2, Images.JhinxpayProject3, Images.JhinxpayProject4].map((image, index) => (
              <motion.div
                key={index}
                className='min-w-full sm:hidden snap-center'
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Image src={image} width={390} height={250} alt={`JhinxPay screenshot ${index + 1}`} className='w-full rounded-2xl shadow-2xl' />
              </motion.div>
            ))}

            {[Images.SMJhinxpayProject, Images.SMJhinxpayProject2, Images.SMJhinxpayProject3, Images.SMJhinxpayProject4].map((image, index) => (
              <motion.div
                key={index}
                className='min-w-full hidden sm:block snap-center'
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Image src={image} width={1065} height={325} alt={`JhinxPay screenshot ${index + 1}`} className='w-full rounded-2xl shadow-2xl' />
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
          <p className='font-champBlack text-xl sm:text-2xl'>Fintech Backend — FastAPI · PostgreSQL · Redis</p>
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

export default JhinxpayProject
