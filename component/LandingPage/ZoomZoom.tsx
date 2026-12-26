'use client'
import { Hashtag, Speaker, Zoom, Clapper, Ghost, Trapezium } from '@/assets/svg'
import Header from '@/component/Header'
import React, { useLayoutEffect, useRef, useState } from 'react'
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react'
import { useRouter } from 'next/navigation'

/**
 * SCROLL SEQUENCE  (scrollYProgress 0 → 1 over 550vh)
 *
 * AT LOAD (scroll = 0):
 *   - Headline visible at top of stage, opacity 1
 *   - All 5 icons already visible in their row, full size, below the headline
 *
 * [0 → 0.30]   STATE 1 — Nothing moves. Headline + icons sit in view.
 *
 * [0.30→ 0.44] STATE 2a — Headline fades out (no movement, just opacity).
 *               Icons shrink + converge to cluster.
 *
 * [0.44→ 0.56] STATE 2b — DWELL. Icons sit in cluster. Nothing moves.
 *
 * [0.56→ 0.70] STATE 3a — Icons move from cluster to final slot positions.
 *
 * [0.70→ 0.72] Pause — icons settled.
 *
 * [0.72→ 0.88] STATE 3b — Text fades in row by row.
 *
 * [0.88→ 0.96] CTA fades in.
 *
 * ICON INITIAL POSITIONS (Figma, relative to stage center):
 *   The row sits ~160px below stage center (below the headline).
 *   X offsets: Zoom=-427, Hash=-214, Clap=0, Ghost=+213, Speaker=+426
 *
 * CLUSTER POSITIONS (State 2b, scale 0.40 → 70px wide, 10px gap → 80px step):
 *   Zoom=-160, Hash=-80, Clap=0, Ghost=+80, Speaker=+160  — all y=0
 *
 * FINAL POSITIONS: measured from DOM refs (slot spans in the text layout).
 */

const S = {
  // Icons start at the icon-row position inside the centered flex group.
  // headline (~230px tall) + gap-y-16 (64px) → icon row center ≈ 152px below stage center.
  START_Y: 152,

  // Icons climb to where the headline center sits: ~152px above stage center.
  CLIMB_TO_Y: -152,

  // Each icon starts climbing at a different scroll point (ladder stagger).
  // Zoom goes first, Speaker goes last.
  CLIMB_START_BASE: 0.03,
  CLIMB_STAGGER:    0.04,
  CLIMB_DURATION:   0.12,

  // Headline fades out while shapes are climbing up through it
  HEADLINE_FADE_START: 0.05,
  HEADLINE_FADE_END:   0.22,

  // After climbing, icons converge toward cluster center (y=0)
  CLUSTER_IN_START: 0.24,
  CLUSTER_IN_END:   0.40,
  CLUSTER_SCALE:    0.40,
  // 70px wide icons + 10px gap = 80px step
  CLUSTER_X: [-160, -80, 0, 80, 160] as const,

  // Dwell — icons sit in cluster, nothing moves
  DWELL_END: 0.54,

  // Icons scatter to final text positions
  FINAL_START: 0.54,
  FINAL_END:   0.68,
  FINAL_SCALE: 0.52,

  // Text rows fade in after icons are settled
  TEXT_ROW_1: 0.70,
  TEXT_ROW_2: 0.74,
  TEXT_ROW_3: 0.78,
  TEXT_ROW_4: 0.82,
  TEXT_DUR:   0.06,

  // CTA
  CTA_IN:  0.88,
  CTA_OUT: 0.96,

  // Speaker fades out during final scatter
  SPEAKER_FADE_END: 0.62,
}

const snap  = { stiffness: 340, damping: 28, mass: 0.8 }
const trail = { stiffness: 220, damping: 25, mass: 1.0 }
const lazy  = { stiffness: 155, damping: 23, mass: 1.2 }
const crawl = { stiffness: 105, damping: 21, mass: 1.5 }

type SlotKey = 'zoom' | 'hash' | 'clap' | 'ghost'

const ZoomZoom = () => {
  const pageRef  = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const router   = useRouter()

  const slotRefs: Record<SlotKey, React.RefObject<HTMLSpanElement>> = {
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

  useLayoutEffect(() => {
    const measure = () => {
      if (!stageRef.current) return
      const stage   = stageRef.current.getBoundingClientRect()
      const stageCx = stage.left + stage.width  / 2
      const stageCy = stage.top  + stage.height / 2
      const next    = { ...finalPos }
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
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const { scrollYProgress } = useScroll({
    target: pageRef,
    offset: ['start start', 'end end'],
  })

  // ── HEADLINE — top of stage, fades out only ── 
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
  // Icons start below the fold. Each one climbs up at a staggered scroll
  // point (ladder effect), settles at ROW_Y below the headline, then
  // converges to cluster, dwells, and scatters to final text positions.
  const makeIcon = (
    initX: number,
    clusterIdx: number,
    finalX: number,
    finalY: number,
    climbOrder: number,   // 0 = first to climb, 4 = last
    cfg: typeof snap,
    fadeOut = false,
  ) => {
    const climbStart = S.CLIMB_START_BASE + climbOrder * S.CLIMB_STAGGER
    const climbEnd   = climbStart + S.CLIMB_DURATION
    const clusterX   = S.CLUSTER_X[clusterIdx]

    const x = useSpring(
      useTransform(
        scrollYProgress,
        [0,      climbStart, climbEnd, S.CLUSTER_IN_START, S.CLUSTER_IN_END, S.DWELL_END, S.FINAL_START, S.FINAL_END],
        [initX,  initX,      initX,    initX,               clusterX,         clusterX,    clusterX,      finalX     ]
      ),
      cfg
    )

    const y = useSpring(
      useTransform(
        scrollYProgress,
        [0,            climbStart,    climbEnd,       S.CLUSTER_IN_START, S.CLUSTER_IN_END, S.DWELL_END, S.FINAL_START, S.FINAL_END],
        [S.START_Y,    S.START_Y,     S.CLIMB_TO_Y,   S.CLIMB_TO_Y,        0,                0,           0,             finalY     ]
      ),
      cfg
    )

    const scale = useSpring(
      useTransform(
        scrollYProgress,
        [S.CLUSTER_IN_START, S.CLUSTER_IN_END, S.DWELL_END,     S.FINAL_START,   S.FINAL_END  ],
        [1,                   S.CLUSTER_SCALE,  S.CLUSTER_SCALE, S.CLUSTER_SCALE, S.FINAL_SCALE]
      ),
      cfg
    )

    const opacity = fadeOut
      ? useTransform(scrollYProgress, [S.DWELL_END, S.SPEAKER_FADE_END], [1, 0])
      : undefined

    return { x, y, scale, opacity }
  }

  const zoom    = makeIcon(-427,  0, finalPos.zoom.x,  finalPos.zoom.y,  0, snap)
  const hash    = makeIcon(-214,  1, finalPos.hash.x,  finalPos.hash.y,  1, trail)
  const clap    = makeIcon(   0,  2, finalPos.clap.x,  finalPos.clap.y,  2, trail)
  const ghost   = makeIcon( 213,  3, finalPos.ghost.x, finalPos.ghost.y, 3, lazy)
  const speaker = makeIcon( 426,  4, 180,              0,                4, crawl, true)

  // Slot size = 176 × FINAL_SCALE ≈ 91px
  const SLOT = Math.round(176 * S.FINAL_SCALE)

  return (
    <motion.div
      className='h-[550vh] flex flex-col'
      ref={pageRef}
    >
      <div className='h-screen sticky top-0 flex flex-col pt-5 px-4 pb-5 overflow-hidden'>

        {/* Header */}
        <Header className='' />

        {/* Stage */}
        <div ref={stageRef} className='relative flex-1'>

          {/* ── STATE 1 LAYOUT — headline + icon row as one centered group ── */}
          {/* This div is the visual anchor. Both elements sit inside it so   */}
          {/* they always center together and maintain spacing on any screen.  */}
          <div className='absolute inset-0 flex flex-col items-center justify-center gap-y-16 pointer-events-none'>

            {/* Headline */}
            <motion.p
              className='font-champBlack text-brand-white text-[48px] lg:text-[72px] leading-[1.15] max-w-[900px] text-center select-none z-10'
              style={{ opacity: headlineOpacity }}
            >
              The product Engineer<br />
              you <span className='text-secondary'>wish</span> you hired
            </motion.p>

            {/* Icon row placeholder — same width as the full spread so the   */}
            {/* row occupies space and pushes the headline up correctly.       */}
            {/* The actual icons float here via absolute transforms below.     */}
            <div className='w-[176px] h-[176px] opacity-0' aria-hidden />
          </div>

          {/* ── FINAL TEXT — centered in stage, invisible until State 3 ── */}
          <div className='absolute inset-0 flex items-center justify-center'>
            <div className='flex flex-col items-center font-champBlack text-brand-white text-[48px] lg:text-[64px] leading-snug select-none'>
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

          {/* ── ICONS — anchored from stage center ── */}
          <div className='absolute inset-0 flex items-center justify-center pointer-events-none z-20'>

            {/* ZOOM — red rounded square */}
            <motion.div
              className='absolute flex items-center justify-center w-[176px] h-[176px] bg-secondary rounded-[28px]'
              style={{ x: zoom.x, y: zoom.y, scale: zoom.scale }}
            >
              <Zoom width={120} height={120} />
            </motion.div>

            {/* HASHTAG — blue circle */}
            <motion.div
              className='absolute flex items-center justify-center w-[176px] h-[176px] bg-primary rounded-full border border-[#242525]'
              style={{ x: hash.x, y: hash.y, scale: hash.scale }}
            >
              <Hashtag width={116} height={116} />
            </motion.div>

            {/* CLAPPER — green rounded square */}
            <motion.div
              className='absolute flex items-center justify-center w-[176px] h-[176px] bg-green rounded-[18px]'
              style={{ x: clap.x, y: clap.y, scale: clap.scale }}
            >
              <Clapper />
            </motion.div>

            {/* GHOST — trapezium shape (SVG provides the yellow background shape) */}
            <motion.div
              className='absolute flex items-center justify-center w-[180px] h-[176px]'
              style={{ x: ghost.x, y: ghost.y, scale: ghost.scale }}
            >
              {/* Trapezium is the background shape */}
              <Trapezium className='absolute inset-0 w-full h-full' />
              {/* Ghost icon sits on top, centered, slightly smaller */}
              <div className='relative z-10 flex items-center justify-center w-[110px] h-[110px]'>
                <Ghost />
              </div>
            </motion.div>

            {/* SPEAKER — blue rounded square, fades out before State 3 */}
            <motion.div
              className='absolute flex items-center justify-center w-[176px] h-[176px] bg-primary rounded-[18px]'
              style={{ x: speaker.x, y: speaker.y, scale: speaker.scale, opacity: speaker.opacity }}
            >
              <Speaker width={120} height={120} />
            </motion.div>

          </div>

        </div>

        {/* ── CTA ── */}
        <motion.div
          className='self-center'
          style={{ opacity: ctaOpacity, y: ctaY }}
        >
          <button
            onClick={() => router.push('#finally')}
            className='bg-pink rounded-full px-10 py-3 font-bold text-brand-black text-sm'
          >
            Let's get your product live!
          </button>
        </motion.div>

      </div>
    </motion.div>
  )
}

export default ZoomZoom
