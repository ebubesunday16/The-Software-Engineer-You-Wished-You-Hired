'use client'
import { Images } from '@/assets/png'
import { Hamburger, X } from '@/assets/svg'
import Image from 'next/image'
import React, { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

const MenuItems = [
  { label: 'About Me',          href: '#introduction' },
  { label: 'Featured Projects', href: '#featured' },
  { label: 'Stack',             href: '#stack' },
  { label: 'Contact',           href: '#finally' },
]

const Header = ({ className }: { className: string }) => {
  const [openMenu, setOpenMenu]   = useState(false)
  const [activeItem, setActiveItem] = useState('About Me')
  const headerRef = useRef<HTMLDivElement>(null)

  const handleMenuToggle = () => {
    setOpenMenu(prev => {
      if (!prev) setActiveItem('About Me')
      return !prev
    })
  }

  const handleItemClick = (label: string) => {
    setActiveItem(label)
    setOpenMenu(false)
  }

  return (
    /* Wrapper — relative so the expanding overlay is positioned against it */
    <div className={`relative self-center z-50 ${className}`}>

      {/* ── Header pill ── */}
      <div
        ref={headerRef}
        className='bg-[#181919] border border-[#303131] flex items-center justify-center px-4 py-1.5 space-x-3 rounded-[12px]'
      >
        <Image src={Images.Logo} width={35} height={35} alt='Logo' />
        <button onClick={handleMenuToggle} className='cursor-pointer' aria-label='Toggle menu'>
          <Hamburger />
        </button>
      </div>

      {/* ── Expanding overlay — grows from the pill outward ── */}
      <AnimatePresence>
        {openMenu && (
          <>
            {/* Dim scrim */}
            <motion.div
              className='fixed inset-0 bg-black/50 backdrop-blur-sm z-40'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setOpenMenu(false)}
            />

            {/* Panel — anchored to the top of the header pill, expands downward */}
            <motion.div
              className='absolute top-0 left-1/2 z-50 origin-top overflow-hidden
                         bg-[#181919] border border-[#303131] rounded-[16px] shadow-2xl'
              style={{ translateX: '-50%' }}
              initial={{ scaleX: 1, scaleY: 0, opacity: 0.6 }}
              animate={{ scaleX: 1, scaleY: 1, opacity: 1 }}
              exit={{ scaleX: 1, scaleY: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30, mass: 0.8 }}
            >
              {/* Inner content — fixed width so it doesn't jitter during scale */}
              <div className='w-[260px] px-3 pt-3 pb-4'>

                {/* Close button row */}
                <div className='flex justify-end mb-2'>
                  <button
                    onClick={handleMenuToggle}
                    className='cursor-pointer rounded-full w-7 h-7 bg-[#17BEBB] flex items-center justify-center'
                    aria-label='Close menu'
                  >
                    <X className='w-4 h-4 text-white' />
                  </button>
                </div>

                {/* Menu items */}
                <div className='flex flex-col gap-1.5'>
                  {MenuItems.map((menu, i) => (
                    <motion.a
                      key={menu.href}
                      href={menu.href}
                      onClick={() => handleItemClick(menu.label)}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ delay: 0.08 + i * 0.045, duration: 0.2 }}
                      className={`block font-semibold text-sm px-4 py-3 rounded-[10px] transition-colors duration-150
                        ${activeItem === menu.label
                          ? 'bg-[#F3C7DE] text-[#141414]'
                          : 'text-brand-white hover:bg-[#F3C7DE] hover:text-[#141414]'
                        }`}
                    >
                      {menu.label}
                    </motion.a>
                  ))}
                </div>

              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  )
}

export default Header
