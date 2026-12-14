'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
    LazyMotion,
    MotionConfig,
    domAnimation,
    m,
    useInView,
    type Variants,
} from 'framer-motion'

/* -------------------------------------------------------------------------- */
/*  Content                                                                   */
/* -------------------------------------------------------------------------- */

const FEATURES = [
    'Smart Photo Selection',
    'Projects & Files',
    'Attendance & Payroll',
    'Contracts & Quotations',
    'Website Builder',
    'Packages & Services',
] as const

/* -------------------------------------------------------------------------- */
/*  Motion presets (defined once, outside the component)                      */
/* -------------------------------------------------------------------------- */

const EASE_OUT = [0.22, 1, 0.36, 1] as const

const VIEWPORT = { once: true, amount: 0.2 } as const

// One orchestrated reveal for the whole text column (single observer,
// children stagger from the parent instead of each watching the viewport).
const column: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
}

const rise: Variants = {
    hidden: { opacity: 0, y: 18 },
    show: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.7, ease: EASE_OUT },
    },
}

const chipList: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.06 } },
}

const chip: Variants = {
    hidden: { opacity: 0, y: 10 },
    show: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.45, ease: EASE_OUT },
    },
}

const loop = (duration: number, delay = 0) => ({
    duration,
    delay,
    repeat: Infinity,
    ease: 'easeInOut' as const,
})

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

const PicknnovateSection = () => {
    // Infinite animations only run while the board is on screen,
    // so nothing keeps burning CPU/GPU after the user scrolls away.
    const boardRef = useRef<HTMLDivElement>(null)
    const boardActive = useInView(boardRef, { margin: '0px 0px -10% 0px' })

    return (
        // MotionConfig makes every animation respect "prefers-reduced-motion".
        // LazyMotion + `m` keeps the framer-motion bundle much smaller.
        <MotionConfig reducedMotion="user">
            <LazyMotion features={domAnimation} strict>
                <section
                    aria-labelledby="picknnovate-heading"
                    className="relative isolate overflow-hidden bg-[#111214] px-5 py-20 md:px-8 md:py-28"
                >
                    {/* ---------------------------------------------------- */}
                    {/*  Background (static, no blur filters = cheap paint)  */}
                    {/* ---------------------------------------------------- */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 -z-10"
                    >
                        <div
                            className="absolute -right-40 -top-56 h-[700px] w-[700px]"
                            style={{
                                background:
                                    'radial-gradient(closest-side, rgba(255,201,54,0.10), transparent)',
                            }}
                        />
                        <div
                            className="absolute -bottom-56 -left-40 h-[600px] w-[600px]"
                            style={{
                                background:
                                    'radial-gradient(closest-side, rgba(255,201,54,0.07), transparent)',
                            }}
                        />
                        <div
                            className="absolute inset-0 opacity-[0.04]"
                            style={{
                                backgroundImage:
                                    'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
                                backgroundSize: '56px 56px',
                                // Fades the grid out toward the edges
                                WebkitMaskImage:
                                    'radial-gradient(ellipse at center, #000 30%, transparent 75%)',
                                maskImage:
                                    'radial-gradient(ellipse at center, #000 30%, transparent 75%)',
                            }}
                        />
                    </div>

                    <div className="relative z-10 mx-auto max-w-7xl">
                        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-8">
                            {/* ------------------------------------------------ */}
                            {/*  CONTENT                                         */}
                            {/* ------------------------------------------------ */}
                            <m.div
                                variants={column}
                                initial="hidden"
                                whileInView="show"
                                viewport={VIEWPORT}
                                className="text-center lg:text-left"
                            >
                                {/* Label */}
                                <m.div
                                    variants={rise}
                                    className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-[#FFC936]/30 bg-[#FFC936]/[0.06] px-4 py-2"
                                >
                                    <span className="relative flex h-2 w-2">
                                        <span className="absolute inline-flex h-full w-full rounded-full bg-[#FFC936] opacity-60 motion-safe:animate-ping" />
                                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FFC936]" />
                                    </span>
                                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FFC936] md:text-xs">
                                        A New Innovation by Innovate
                                    </span>
                                </m.div>

                                {/* Heading */}
                                <m.h2
                                    id="picknnovate-heading"
                                    variants={rise}
                                    className="text-balance text-4xl font-bold leading-[1.1] tracking-tight text-white md:text-5xl xl:text-6xl"
                                >
                                    Meet{' '}
                                    <span className="relative inline-block text-[#FFC936]">
                                        Picknnovate.
                                        <m.span
                                            aria-hidden="true"
                                            initial={{ scaleX: 0 }}
                                            whileInView={{ scaleX: 1 }}
                                            viewport={{ once: true }}
                                            transition={{
                                                duration: 0.9,
                                                delay: 0.6,
                                                ease: EASE_OUT,
                                            }}
                                            className="absolute -bottom-2 left-0 h-[3px] w-full origin-left rounded-full bg-[#FFC936]/60"
                                        />
                                    </span>
                                    <br />
                                    Your Studio.
                                    <br />
                                    One Workspace.
                                </m.h2>

                                {/* Description */}
                                <m.p
                                    variants={rise}
                                    className="mx-auto mt-8 max-w-xl text-sm leading-relaxed text-white/70 md:text-base lg:mx-0"
                                >
                                    From smart photo selection to complete
                                    studio management, run your entire
                                    photography business from one powerful
                                    workspace. Less juggling. More creating.
                                </m.p>

                                {/* Features */}
                                <m.ul
                                    variants={chipList}
                                    aria-label="Picknnovate features"
                                    className="mx-auto mt-8 flex max-w-xl flex-wrap justify-center gap-2 lg:mx-0 lg:justify-start"
                                >
                                    {FEATURES.map((feature) => (
                                        <m.li
                                            key={feature}
                                            variants={chip}
                                            // Hover handled in CSS: no JS, no re-renders
                                            className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[11px] text-white/75 transition-[transform,color,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-[#FFC936]/60 hover:bg-[#FFC936]/[0.06] hover:text-[#FFC936] md:text-xs"
                                        >
                                            {feature}
                                        </m.li>
                                    ))}
                                </m.ul>

                                {/* CTA */}
                                <m.div
                                    variants={rise}
                                    className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start"
                                >
                                    <Link
                                        href="https://picknnovate.innovateweddingcompany.com/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group inline-flex items-center justify-center gap-3 rounded-lg bg-[#FFC936] px-7 py-3.5 text-sm font-semibold text-[#111214] shadow-[0_6px_24px_rgba(255,201,54,0.18)] transition-[background-color,box-shadow,transform] duration-300 hover:bg-white hover:shadow-[0_10px_34px_rgba(255,201,54,0.32)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC936] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111214] active:scale-[0.98]"
                                    >
                                        Explore Picknnovate
                                        <span
                                            aria-hidden="true"
                                            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-1"
                                        >
                                            ↗
                                        </span>
                                        <span className="sr-only">
                                            (opens in a new tab)
                                        </span>
                                    </Link>

                                    <span className="text-xs tracking-wide text-white/45">
                                        Built by Innovate Wedding Company
                                    </span>
                                </m.div>
                            </m.div>

                            {/* ------------------------------------------------ */}
                            {/*  ROBOT & PRODUCT BOARD                           */}
                            {/* ------------------------------------------------ */}
                            <m.div
                                ref={boardRef}
                                initial={{ opacity: 0, scale: 0.96, y: 20 }}
                                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                                viewport={VIEWPORT}
                                transition={{ duration: 0.9, ease: EASE_OUT }}
                                // `container-type` lets the board text scale with
                                // the board itself (cqw units), not the viewport.
                                className="relative mx-auto w-full max-w-2xl [container-type:inline-size]"
                            >
                                {/* Ambient glow (opacity only = GPU friendly) */}
                                <m.div
                                    aria-hidden="true"
                                    animate={
                                        boardActive
                                            ? { opacity: [0.4, 0.8, 0.4] }
                                            : { opacity: 0.4 }
                                    }
                                    transition={loop(5)}
                                    className="pointer-events-none absolute bottom-[2%] left-[12%] h-[48%] w-[68%]"
                                    style={{
                                        background:
                                            'radial-gradient(closest-side, rgba(255,201,54,0.30), transparent)',
                                    }}
                                />

                                {/* Decorative floating accents (transform only) */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 z-20"
                                >
                                    <m.div
                                        animate={
                                            boardActive
                                                ? { y: [0, -12, 0], opacity: [0.5, 1, 0.5] }
                                                : undefined
                                        }
                                        transition={loop(4.5)}
                                        className="absolute right-[8%] top-[12%] h-3 w-3 rounded-full bg-[#FFC936] shadow-[0_0_16px_#FFC936]"
                                    />
                                    <m.div
                                        animate={
                                            boardActive
                                                ? { y: [0, 10, 0], x: [0, 5, 0] }
                                                : undefined
                                        }
                                        transition={loop(5, 0.4)}
                                        className="absolute right-[2%] top-[35%] h-2 w-2 rounded-full bg-white/60"
                                    />
                                    <m.div
                                        animate={
                                            boardActive
                                                ? { y: [0, -9, 0], rotate: [45, 135, 45] }
                                                : undefined
                                        }
                                        transition={loop(8, 0.8)}
                                        className="absolute bottom-[17%] right-[12%] h-3 w-3 rotate-45 border border-[#FFC936]/70"
                                    />
                                </div>

                                {/* Robot + board */}
                                <m.div
                                    animate={
                                        boardActive
                                            ? { y: [0, -8, 0], rotate: [0, 0.4, 0] }
                                            : undefined
                                    }
                                    transition={loop(6)}
                                    className="relative aspect-[3/2] w-full will-change-transform"
                                >
                                    <Image
                                        src="/picknnovate-robot.png"
                                        alt="Picknnovate robot mascot presenting the product"
                                        fill
                                        sizes="(max-width: 1024px) 100vw, 672px"
                                        quality={85}
                                        className="select-none object-contain rounded-xl"
                                        draggable={false}
                                    />

                                    {/* Board content */}
                                    <m.div
                                        initial={{ opacity: 0, y: 8 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{
                                            duration: 0.8,
                                            delay: 0.6,
                                            ease: EASE_OUT,
                                        }}
                                        className="absolute left-[55%] top-[20%] flex h-[57%] w-[37%] flex-col items-start justify-center px-[2cqw] text-[#171717]"
                                    >
                                        <span
                                            className="font-bold uppercase tracking-widest text-[#A57A00]"
                                            style={{ fontSize: 'clamp(6px, 1.5cqw, 10px)' }}
                                        >
                                            Introducing
                                        </span>

                                        <h3
                                            className="mt-[1cqw] font-bold leading-[1.12]"
                                            style={{ fontSize: 'clamp(10px, 3.6cqw, 26px)' }}
                                        >
                                            Your Studio.
                                            <br />
                                            Smarter Than
                                            <br />
                                            Ever.
                                        </h3>

                                        <p
                                            className="mt-[1cqw] leading-relaxed text-black/65"
                                            style={{ fontSize: 'clamp(6px, 1.7cqw, 12px)' }}
                                        >
                                            Everything your photography studio
                                            needs, all in one place.
                                        </p>

                                        {/* Badge: glow pulses via opacity, not box-shadow */}
                                        <div className="relative mt-[1.6cqw] w-full">
                                            <m.span
                                                aria-hidden="true"
                                                animate={
                                                    boardActive
                                                        ? { opacity: [0.15, 0.6, 0.15] }
                                                        : { opacity: 0.15 }
                                                }
                                                transition={loop(3.5)}
                                                className="absolute inset-0 rounded-md shadow-[0_3px_16px_rgba(255,201,54,0.9)]"
                                            />
                                            <p
                                                className="relative rounded-md bg-[#FFC936] px-[1.4cqw] py-[0.9cqw] font-bold"
                                                style={{ fontSize: 'clamp(6px, 1.7cqw, 12px)' }}
                                            >
                                                PICK. ENJOY. DELIVER.
                                            </p>
                                        </div>
                                    </m.div>
                                </m.div>

                                {/* Brand tag */}
                                <p className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap text-[9px] uppercase tracking-[0.3em] text-white/40">
                                    Meet your new studio companion
                                </p>
                            </m.div>
                        </div>

                        {/* ---------------------------------------------------- */}
                        {/*  Bottom branding                                     */}
                        {/* ---------------------------------------------------- */}
                        <m.div
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2, duration: 0.8, ease: EASE_OUT }}
                            className="mt-16 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-7 sm:flex-row"
                        >
                            <p className="text-[10px] uppercase tracking-[0.2em] text-white/45">
                                Powered by Innovate Wedding Company
                            </p>
                            <p className="text-[10px] tracking-wider text-[#FFC936]/75">
                                INNOVATION MEETS CREATIVITY.
                            </p>
                        </m.div>
                    </div>
                </section>
            </LazyMotion>
        </MotionConfig>
    )
}

export default PicknnovateSection