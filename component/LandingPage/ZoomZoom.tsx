'use client'
import { Hashtag, Speaker, Zoom, Clapper, Ghost, Trapezium } from '@/assets/svg'
import Header from '@/component/Header'
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react'
import { useRouter } from 'next/navigation'

/**
 * DESKTOP (≥ 768px): exact committed values — nothing changed from 84b9b6d.
 * MOBILE  (< 768px): 4 icons in row, sizes derived from stage width,
 *                    Speaker hidden then fades in during cluster phase.
 */

// ── Timing (identical for all screen sizes) ──────────────────────────────────
const S = {
  START_Y:             152,
  CLIMB_TO_Y:         -152,
  CLIMB_START_BASE:    0.01,
  CLIMB_STAGGER:       0.02,
  CLIMB_DURATION:      0.03,
  HEADLINE_FADE_START: 0.03,
  HEADLINE_FADE_END:   0.12,
  CLUSTER_IN_START:    0.14,
  CLUSTER_IN_END:      0.24,
  CLUSTER_SCALE:       0.40,
  CLUSTER_X: [-160, -80, 0, 80, 160] as const,
  DWELL_END:           0.32,
  FINAL_START:         0.32,
  FINAL_END:           0.44,
  FINAL_SCALE:         0.52,
  TEXT_ROW_1:          0.46,
  TEXT_ROW_2:          0.50,
  TEXT_ROW_3:          0.54,
  TEXT_ROW_4:          0.58,
  TEXT_DUR:            0.04,
  CTA_IN:              0.62,
  CTA_OUT:             0.66,
  SPEAKER_FADE_END:    0.46,
}

// ── Mobile layout (only used when width < 768) ───────────────────────────────
type MobileLayout = {
  iconSize:   number
  spread:     [number, number, number, number, number]
  clusterX:   [number, number, number, number, number]
  speakerFinalX: number
  startY:     number
  climbToY:   number
}

const getMobileLayout = (stageWidth: number): MobileLayout => {
  // Initial display size — smaller on sub-360 screens
  const minSize  = stageWidth < 360 ? 72 : 88
  const maxSize  = stageWidth < 360 ? 80 : 120
  const iconSize = Math.min(Math.max(Math.floor(stageWidth * 0.20), minSize), maxSize)
  const gap      = Math.max(Math.floor(iconSize * 0.18), 10)
  const step     = iconSize + gap

  // 4 icons centred: [-1.5*step, -0.5*step, +0.5*step, +1.5*step]
  const spread: [number, number, number, number, number] = [
    -Math.round(1.5 * step),
    -Math.round(0.5 * step),
     Math.round(0.5 * step),
     Math.round(1.5 * step),
    0,
  ]

  // Cluster uses a FIXED base of 88px regardless of initial display size,
  // so the cluster/scatter phases look the same on all mobile screens.
  const clusterBase = 88
  const cs  = Math.floor(clusterBase * 0.40)  // 35px
  const cg  = Math.max(6, Math.floor(cs * 0.15)) // ~5px → use 6
  const cst = cs + cg  // ~41px step
  const clusterX: [number, number, number, number, number] = [
    -2 * cst, -cst, 0, cst, 2 * cst,
  ]

  return {
    iconSize,
    spread,
    clusterX,
    speakerFinalX: 2 * cst,
    startY:   120,
    climbToY: -120,
  }
}

// ── Idle word cycle (headline only) ────────────────────────────────────────
// While the user is idle and the headline is on screen, the word "product"
// cycles: product → backend → software → product … Any interaction settles
// it back on "product". The slot reserves the widest word's width so the
// centered headline never shifts horizontally.
const CYCLE_WORDS = ['product', 'backend', 'software'] as const
const IDLE_DELAY_MS  = 2000  // quiet time before the cycle starts
const WORD_DWELL_MS  = 2200  // how long each word holds before swapping

const snap  = { stiffness: 500, damping: 32, mass: 0.6 }
const trail = { stiffness: 220, damping: 25, mass: 1.0 }
const lazy  = { stiffness: 155, damping: 23, mass: 1.2 }
const crawl = { stiffness: 105, damping: 21, mass: 1.5 }

type SlotKey = 'zoom' | 'hash' | 'clap' | 'ghost'

const ZoomZoom = () => {
  const pageRef  = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const router   = useRouter()

  const slotRefs: Record<SlotKey, React.RefObject<HTMLSpanElement | null>> = {
    zoom:  useRef<HTMLSpanElement>(null),
    hash:  useRef<HTMLSpanElement>(null),
    clap:  useRef<HTMLSpanElement>(null),
    ghost: useRef<HTMLSpanElement>(null),
  }

  const [finalPos, setFinalPos] = useState<Record<SlotKey, { x: number; y: number }>>({
    zoom:  { x: 0, y: 0 },
    hash:  { x: 0, y: 0 },
    clap:  { x: 0, y: 0 },
    ghost: { x: 0, y: 0 },
  })

  // null = not yet measured (hides icons to prevent flash), false = desktop, MobileLayout = mobile
  const [mobile, setMobile] = useState<MobileLayout | null | false>(null)

  // Step 1 — measure layout on mount + resize
  useLayoutEffect(() => {
    const measureLayout = () => {
      if (!stageRef.current) return
      const w = stageRef.current.getBoundingClientRect().width
      setMobile(w < 768 ? getMobileLayout(w) : false)
    }
    measureLayout()
    window.addEventListener('resize', measureLayout)
    return () => window.removeEventListener('resize', measureLayout)
  }, [])

  // Step 2 — measure slot positions AFTER mobile state has updated
  useLayoutEffect(() => {
    if (mobile === null) return
    if (!stageRef.current) return
    const stage   = stageRef.current.getBoundingClientRect()
    const stageCx = stage.left + stage.width  / 2
    const stageCy = stage.top  + stage.height / 2
    const next = { zoom: {x:0,y:0}, hash: {x:0,y:0}, clap: {x:0,y:0}, ghost: {x:0,y:0} }
    ;(Object.keys(slotRefs) as SlotKey[]).forEach((key) => {
      const el = slotRefs[key].current
      if (!el) return
      const r = el.getBoundingClientRect()
      next[key] = {
        x: (r.left + r.width  / 2) - stageCx,
        y: (r.top  + r.height / 2) - stageCy,
      }
    })
    setFinalPos(next)
  }, [mobile])

  const { scrollYProgress } = useScroll({
    target: pageRef,
    offset: ['start start', 'end end'],
  })

  // ── IDLE WORD CYCLE ──────────────────────────────────────────────────
  // Runs only while: user is idle (2s), headline is on screen, tab visible,
  // and the user hasn't asked for reduced motion.
  const [wordIdx, setWordIdx] = useState(0)

  const idleTimer  = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const cycleTimer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  const headlineOn = useRef(true)

  const stopCycle = () => {
    clearTimeout(idleTimer.current)
    clearInterval(cycleTimer.current)
    idleTimer.current  = undefined
    cycleTimer.current = undefined
  }

  const settleOnProduct = () => {
    stopCycle()
    setWordIdx(0) // React bails out when already 0, so this is cheap on mousemove
  }

  const armIdle = () => {
    if (idleTimer.current) clearTimeout(idleTimer.current)
    idleTimer.current = setTimeout(() => {
      if (!headlineOn.current) return // headline already scrolled away — don't cycle
      cycleTimer.current = setInterval(() => {
        setWordIdx((i) => (i + 1) % CYCLE_WORDS.length)
      }, WORD_DWELL_MS)
    }, IDLE_DELAY_MS)
  }

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const onActivity = () => {
      settleOnProduct()
      armIdle()
    }

    const onVisibility = () => {
      if (document.hidden) stopCycle()
      else armIdle()
    }

    const events = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'] as const
    events.forEach((e) => window.addEventListener(e, onActivity, { passive: true }))
    document.addEventListener('visibilitychange', onVisibility)
    armIdle()

    return () => {
      events.forEach((e) => window.removeEventListener(e, onActivity))
      document.removeEventListener('visibilitychange', onVisibility)
      stopCycle()
    }
  }, [])

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const visible = v < S.HEADLINE_FADE_START
    headlineOn.current = visible
    if (!visible) settleOnProduct()
  })





  // ── HEADLINE ──────────────────────────────────────────────────────────
  const headlineOpacity = useTransform(
    scrollYProgress,
    [S.HEADLINE_FADE_START, S.HEADLINE_FADE_END],
    [1, 0]
  )

  // ── FINAL TEXT ────────────────────────────────────────────────────────
  const mkText = (p: number, fromX: number) => ({
    opacity: useTransform(scrollYProgress, [p, p + S.TEXT_DUR], [0, 1]),
    x: useSpring(useTransform(scrollYProgress, [p, p + S.TEXT_DUR], [fromX, 0]), snap),
  })
  const tI     = mkText(S.TEXT_ROW_1, -36)
  const tMake  = mkText(S.TEXT_ROW_2, +36)
  const tIdeas = mkText(S.TEXT_ROW_3, -36)
  const tMoove = mkText(S.TEXT_ROW_4, +36)

  // ── CTA ───────────────────────────────────────────────────────────────
  const ctaOpacity = useTransform(scrollYProgress, [S.CTA_IN, S.CTA_OUT], [0, 1])
  const ctaY       = useSpring(useTransform(scrollYProgress, [S.CTA_IN, S.CTA_OUT], [20, 0]), snap)

  // ── ICON FACTORY ──────────────────────────────────────────────────────
  const makeIcon = (
    initX:       number,
    clusterIdx:  number,
    finalX:      number,
    finalY:      number,
    climbOrder:  number,
    cfg:         typeof snap,
    opacityMode: 'normal' | 'fadeOut' | 'fadeIn' = 'normal',
  ) => {
    const climbStart = S.CLIMB_START_BASE + climbOrder * S.CLIMB_STAGGER
    const climbEnd   = climbStart + S.CLIMB_DURATION

    const clusterX = mobile
      ? mobile.clusterX[clusterIdx]
      : S.CLUSTER_X[clusterIdx]

    const startY   = mobile ? mobile.startY   : S.START_Y
    const climbToY = mobile ? mobile.climbToY : S.CLIMB_TO_Y

    const x = useSpring(
      useTransform(
        scrollYProgress,
        [0, climbStart, climbEnd, S.CLUSTER_IN_START, S.CLUSTER_IN_END, S.DWELL_END, S.FINAL_START, S.FINAL_END],
        [initX, initX, initX, initX, clusterX, clusterX, clusterX, finalX]
      ),
      cfg
    )

    const y = useSpring(
      useTransform(
        scrollYProgress,
        [0, climbStart, climbEnd, S.CLUSTER_IN_START, S.CLUSTER_IN_END, S.DWELL_END, S.FINAL_START, S.FINAL_END],
        [startY, startY, climbToY, climbToY, 0, 0, 0, finalY]
      ),
      cfg
    )

    const scale = useSpring(
      useTransform(
        scrollYProgress,
        [S.CLUSTER_IN_START, S.CLUSTER_IN_END, S.DWELL_END, S.FINAL_START, S.FINAL_END],
        [1, S.CLUSTER_SCALE, S.CLUSTER_SCALE, S.CLUSTER_SCALE, S.FINAL_SCALE]
      ),
      cfg
    )

    let opacity
    if (opacityMode === 'fadeOut') {
      opacity = useTransform(scrollYProgress, [S.DWELL_END, S.SPEAKER_FADE_END], [1, 0])
    } else if (opacityMode === 'fadeIn') {
      opacity = useTransform(scrollYProgress,
        [0, S.FINAL_START, S.FINAL_START + 0.07, S.SPEAKER_FADE_END],
        [0, 0, 1, 0]
      )
    }

    return { x, y, scale, opacity }
  }

  const isMobileLayout = !!mobile // null (unmeasured) and false (desktop) are both falsy
  const spread         = isMobileLayout ? (mobile as MobileLayout).spread : [-427, -214, 0, 213, 426] as const
  const speakerMode    = isMobileLayout ? 'fadeIn' : 'fadeOut'
  const speakerFinalX  = isMobileLayout ? (mobile as MobileLayout).speakerFinalX : 180

  const zoom    = makeIcon(spread[0], 0, finalPos.zoom.x,  finalPos.zoom.y,  0, snap,  'normal')
  const hash    = makeIcon(spread[1], 1, finalPos.hash.x,  finalPos.hash.y,  1, trail, 'normal')
  const clap    = makeIcon(spread[2], 2, finalPos.clap.x,  finalPos.clap.y,  2, trail, 'normal')
  const ghost   = makeIcon(spread[3], 3, finalPos.ghost.x, finalPos.ghost.y, 3, lazy,  'normal')
  const speaker = makeIcon(spread[4], 4, speakerFinalX,    0,                4, crawl, speakerMode)

  // Desktop: hardcoded sizes (exact as committed). Mobile: derived.
  const isDesktop   = mobile === false
  const isReady     = mobile !== null  // hide icons until layout is measured
  const iconSize    = isMobileLayout ? (mobile as MobileLayout).iconSize : 176
  const iconSizeStr = `${iconSize}px`
  const SLOT        = isDesktop ? Math.round(176 * S.FINAL_SCALE) : Math.round(iconSize * S.FINAL_SCALE)
  const ratio       = iconSize / 176
  const svgLarge    = isDesktop ? 120 : Math.round(120 * ratio)
  const svgHash     = isDesktop ? 116 : Math.round(116 * ratio)
  const svgGhost    = isDesktop ? 110 : Math.round(110 * ratio)

  return (
    <motion.div className='h-[250vh] flex flex-col' ref={pageRef}>
      <div className='h-screen sticky top-0 flex flex-col pt-5 px-4 pb-5'>

        {/* Block spacer that reserves the header's height in the flex column.
            Header sits absolute inside it, so the overlay expands from here. */}
        <div className='relative w-full flex justify-center' style={{ height: 48 }}>
          <Header className='' />
        </div>

        <div ref={stageRef} className='relative flex-1'>

          {/* ── STATE 1 — centered group ── */}
          <div className='absolute inset-0 flex flex-col items-center justify-center gap-y-16 pointer-events-none'>
            <motion.p
              className='font-champBlack text-brand-white text-[32px] sm:text-[64px] lg:text-[72px] leading-[1.15] max-w-[900px] text-center select-none z-10 px-4'
              style={{ opacity: headlineOpacity }}
            >
              The{' '}
              {/* Word slot: all variants stacked in one grid cell so the slot
                  keeps the widest word's width and the centered line never
                  shifts sideways when the word swaps. */}
              <span className='relative inline-grid align-baseline justify-items-center'>
                {CYCLE_WORDS.map((w, i) => (
                  <motion.span
                    key={w}
                    className='inline-block'
                    style={{ gridArea: '1 / 1' }}
                    initial={false}
                    animate={
                      i === wordIdx
                        ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                        : { opacity: 0, y: i < wordIdx ? '-0.5em' : '0.5em', filter: 'blur(3px)' }
                    }
                    transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                  >
                    {w}
                  </motion.span>
                ))}
              </span>{' '}
              Engineer
              <br />
              you <span>wish</span> you hired
            </motion.p>
            <div style={{ width: iconSizeStr, height: iconSizeStr }} className='opacity-0' aria-hidden />
          </div>

          {/* ── FINAL TEXT ── */}
          <div className='absolute inset-0 flex items-center justify-center'>
            <div className={`flex flex-col items-center font-champBlack text-brand-white leading-snug select-none ${isMobileLayout ? 'text-[32px]' : 'text-[48px] lg:text-[64px]'}`}>
              <div className='flex items-center gap-x-2'>
                <motion.span style={{ opacity: tI.opacity, x: tI.x }}>I</motion.span>
                <span ref={slotRefs.hash} style={{ width: SLOT, height: SLOT, display: 'inline-block' }} />
              </div>
              <motion.span style={{ opacity: tMake.opacity, x: tMake.x }}>make</motion.span>
              <div className='flex items-center gap-x-2'>
                <motion.span style={{ opacity: tIdeas.opacity, x: tIdeas.x }}>ideas</motion.span>
                <span ref={slotRefs.zoom} style={{ width: SLOT, height: SLOT, display: 'inline-block' }} />
              </div>
              <div className='flex items-center gap-x-2'>
                <span ref={slotRefs.clap}  style={{ width: SLOT, height: SLOT, display: 'inline-block' }} />
                <span ref={slotRefs.ghost} style={{ width: SLOT, height: SLOT, display: 'inline-block' }} />
                <motion.span style={{ opacity: tMoove.opacity, x: tMoove.x }}>moove</motion.span>
              </div>
            </div>
          </div>

          {/* ── ICONS ── */}
          <div className={`absolute inset-0 flex items-center justify-center pointer-events-none z-20 ${isReady ? '' : 'invisible'}`}>

            {/* ZOOM */}
            {isDesktop ? (
              <motion.div
                className='absolute flex items-center justify-center w-[176px] h-[176px] bg-secondary rounded-[18px]'
                style={{ x: zoom.x, y: zoom.y, scale: zoom.scale }}
              >
                <Zoom width={120} height={120} />
              </motion.div>
            ) : (
              <motion.div
                className='absolute flex items-center justify-center bg-secondary rounded-[18px]'
                style={{ width: iconSizeStr, height: iconSizeStr, x: zoom.x, y: zoom.y, scale: zoom.scale }}
              >
                <Zoom width={svgLarge} height={svgLarge} />
              </motion.div>
            )}

            {/* HASHTAG */}
            {isDesktop ? (
              <motion.div
                className='absolute flex items-center justify-center w-[176px] h-[176px] bg-primary rounded-full border border-[#242525]'
                style={{ x: hash.x, y: hash.y, scale: hash.scale }}
              >
                <Hashtag width={116} height={116} />
              </motion.div>
            ) : (
              <motion.div
                className='absolute flex items-center justify-center bg-primary rounded-full border border-[#242525]'
                style={{ width: iconSizeStr, height: iconSizeStr, x: hash.x, y: hash.y, scale: hash.scale }}
              >
                <Hashtag width={svgHash} height={svgHash} />
              </motion.div>
            )}

            {/* CLAPPER */}
            {isDesktop ? (
              <motion.div
                className='absolute flex items-center justify-center w-[176px] h-[176px] bg-green rounded-[18px]'
                style={{ x: clap.x, y: clap.y, scale: clap.scale }}
              >
                <Clapper />
              </motion.div>
            ) : (
              <motion.div
                className='absolute flex items-center justify-center bg-green rounded-[18px]'
                style={{ width: iconSizeStr, height: iconSizeStr, x: clap.x, y: clap.y, scale: clap.scale }}
              >
                <Clapper width={svgLarge} height={svgLarge} />
              </motion.div>
            )}

            {/* GHOST — trapezium */}
            {isDesktop ? (
              <motion.div
                className='absolute flex items-center justify-center w-[180px] h-[176px]'
                style={{ x: ghost.x, y: ghost.y, scale: ghost.scale }}
              >
                <Trapezium className='absolute inset-0 w-full h-full' />
                <div className='relative z-10 flex items-center justify-center w-[110px] h-[110px]'>
                  <Ghost />
                </div>
              </motion.div>
            ) : (
              <motion.div
                className='absolute flex items-center justify-center'
                style={{ width: iconSizeStr, height: iconSizeStr, x: ghost.x, y: ghost.y, scale: ghost.scale }}
              >
                <Trapezium className='absolute inset-0 w-full h-full' />
                <div className='relative z-10 flex items-center justify-center' style={{ width: svgGhost, height: svgGhost }}>
                  <Ghost width={svgGhost} height={svgGhost} />
                </div>
              </motion.div>
            )}

            {/* SPEAKER — desktop only (not used in mobile final arrangement) */}
            {isDesktop && (
              <motion.div
                className='absolute flex items-center justify-center w-[176px] h-[176px] bg-primary rounded-[18px]'
                style={{ x: speaker.x, y: speaker.y, scale: speaker.scale, opacity: speaker.opacity }}
              >
                <Speaker width={120} height={120} />
              </motion.div>
            )}

          </div>

        </div>

        {/* ── CTA ── */}
        <motion.div className='self-center' style={{ opacity: ctaOpacity, y: ctaY }}>
          <button
            onClick={() => router.push('#finally')}
            className='bg-[#2AA6FF] rounded-full px-10 py-3 font-bold text-brand-black text-sm'
          >
            Let&apos;s get your product live!
          </button>
        </motion.div>

      </div>
    </motion.div>
  )
}

export default ZoomZoom
