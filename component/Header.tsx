'use client'
import { Images } from '@/assets/png'
import Image from 'next/image'
import React, { useState, useRef, useEffect } from 'react'
import { flushSync } from 'react-dom'
import { motion, AnimatePresence } from 'motion/react'
import { useClickSound } from '@/hooks/useClickSound'

const MenuItems = [
  { label: 'About Me',   href: '#introduction' },
  { label: 'My Work',    href: '#ideliver' },
  { label: 'More Work',  href: '#ggecl' },
  { label: 'Contact',    href: '#finally' },
]

const spring     = { type: 'spring' as const, stiffness: 420, damping: 34, mass: 0.7 }
const closeTween = { type: 'tween' as const, duration: 0.2, ease: [0.4, 0, 0.2, 1] as [number,number,number,number] }

const HamburgerIcon = () => (
  <svg width='33' height='32' viewBox='0 0 33 32' fill='none' xmlns='http://www.w3.org/2000/svg'>
    <path d='M5.53458 16H27.5346' stroke='#CFD4C5' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'/>
    <path d='M5.53458 8H27.5346'  stroke='#CFD4C5' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'/>
    <path d='M5.53458 24H27.5346' stroke='#CFD4C5' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'/>
  </svg>
)

const CloseIcon = () => (
  <svg width='33' height='32' viewBox='0 0 33 32' fill='none' xmlns='http://www.w3.org/2000/svg'>
    <path d='M8.53458 8L24.5346 24'  stroke='#CFD4C5' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'/>
    <path d='M24.5346 8L8.53458 24' stroke='#CFD4C5' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'/>
  </svg>
)

const Header = ({ className }: { className: string }) => {
  const [open, setOpen]           = useState(false)
  const [activeItem, setActive]   = useState('About Me')
  const [focusedIdx, setFocused]  = useState<number>(-1)
  const playClick                 = useClickSound()
  const itemRefs                  = useRef<(HTMLAnchorElement | null)[]>([])

  // Remove inline Audio init — handled by useClickSound

  const closeMenu = () => {
    playClick()
    flushSync(() => setOpen(false))
    setFocused(-1)
  }

  const handleItemClick = (label: string) => {
    playClick()
    setActive(label)
    flushSync(() => setOpen(false))
    setFocused(-1)
  }

  // Arrow key navigation when menu is open
  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        playClick()
        setFocused(i => {
          const next = (i + 1) % MenuItems.length
          itemRefs.current[next]?.focus()
          return next
        })
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        playClick()
        setFocused(i => {
          const prev = (i - 1 + MenuItems.length) % MenuItems.length
          itemRefs.current[prev]?.focus()
          return prev
        })
      } else if (e.key === 'Escape') {
        closeMenu()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, playClick])

  // Focus first item when menu opens
  useEffect(() => {
    if (open) {
      setTimeout(() => {
        setFocused(0)
        itemRefs.current[0]?.focus()
      }, 180) // wait for card expand animation
    }
  }, [open])

  return (
    <>
      {/* Pill wrapper — no z-index, no stacking context */}
      <div className={`absolute top-0 left-1/2 -translate-x-1/2 ${className}`}>
        <div
          className='relative bg-[#181919] border border-[#303131] flex items-center justify-center px-4 py-1.5 gap-3 rounded-[12px]'
          style={{ zIndex: 10000 }}
        >
          <Image src={Images.Logo} width={35} height={35} alt='Logo' />
          <button
            onClick={() => { playClick(); setOpen(o => !o) }}
            className='cursor-pointer'
            aria-label='Toggle menu'
          >
            {open ? <CloseIcon /> : <HamburgerIcon />}
          </button>
        </div>
      </div>

      {/* Scrim + card — siblings to pill wrapper */}
      <AnimatePresence>
        {open && (
          <>
            {/* Scrim */}
            <motion.div
              className='fixed inset-0 backdrop-blur-sm bg-black/30'
              style={{ zIndex: 9998 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeMenu}
            />

            {/* Card */}
            <motion.div
              className='absolute top-0 left-1/2 bg-[#181919] border border-[#303131] rounded-[12px] overflow-hidden'
              style={{ translateX: '-50%', originY: 0, zIndex: 9999 }}
              initial={{ width: 109, height: 48 }}
              animate={{ width: 240, height: 'auto', transition: spring }}
              exit={{ width: 109, height: 48, transition: closeTween }}
            >
              {/* Top row */}
              <div className='flex items-center justify-between px-4 py-1.5'>
                <Image src={Images.Logo} width={35} height={35} alt='Logo' />
                <button onClick={closeMenu} className='cursor-pointer' aria-label='Close menu'>
                  {open ? <CloseIcon /> : <HamburgerIcon />}
                </button>
              </div>

              <div className='mx-3 h-px bg-[#303131]' />

              <motion.div
                className='flex flex-col gap-1 px-2 py-2'
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15, delay: 0.12 }}
              >
                {MenuItems.map((item, i) => (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: 0.08 + i * 0.04, duration: 0.14 }}
                  >
                    <a
                      ref={el => { itemRefs.current[i] = el }}
                      href={item.href}
                      onClick={() => handleItemClick(item.label)}
                      onFocus={() => setFocused(i)}
                      className={`block font-semibold text-sm px-4 py-2.5 rounded-[8px] transition-colors duration-150 whitespace-nowrap outline-none
                        ${activeItem === item.label
                          ? 'bg-[#2AA6FF] text-[#0C0D0D]'
                          : focusedIdx === i
                            ? 'bg-brand-white text-primary'
                            : 'text-brand-white hover:bg-brand-white hover:text-primary'
                        }`}
                    >
                      {item.label}
                    </a>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

export default Header
