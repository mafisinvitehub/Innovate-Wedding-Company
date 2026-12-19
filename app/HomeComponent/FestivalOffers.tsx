"use client";
// ====================================================================
// FestivalOffers.tsx — Christmas • New Year • Pongal season ONLY
// Season mudinjathum home page la <FestivalOffers /> a delete / comment
// pannidunga. Vera edhum change venam (extra package kooda illa).
//
// Brand spelling, offer text: keezha irukkura BRAND_* matrum ROWS la
// maathikkalaam.
// ====================================================================
import { useEffect, useRef, useState, type CSSProperties, type ReactElement, type KeyboardEvent } from "react";
import type { IconType } from "react-icons";
import { LuArrowRight, LuBrush, LuCamera, LuCode, LuImages, LuPalette, LuPause, LuPercent, LuPlane, LuPlay, LuSparkles, LuSun, LuTreePine } from "react-icons/lu";
import Link from "next/link";
import { Manrope, Noto_Sans_Tamil, Playfair_Display } from "next/font/google";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const display = Playfair_Display({ subsets: ["latin"], weight: ["500", "700"], style: ["normal", "italic"], variable: "--font-display" });
const sans = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-sans" });
const tamil = Noto_Sans_Tamil({ subsets: ["tamil", "latin"], weight: ["500", "700"], variable: "--font-tamil" });

/* ───────────────────────── Content ───────────────────────── */
const BRAND_WEDDING = "Innovate Wedding Company";
const BRAND_APP = "Picknnovate";

type Offer = { icon: IconType; title: string; desc: string; tag: string };
const ROWS: { brand: string; kicker: string; items: Offer[] }[] = [
    {
        brand: BRAND_WEDDING,
        kicker: "Weddings & events",
        items: [
            { icon: LuCamera, title: "Outdoor photoshoot with drone coverage", desc: "Complimentary with every event booking — weddings, birthdays, baby showers and more.", tag: "Free" },
            { icon: LuBrush, title: "Mehndi & reception makeup", desc: "Complimentary when you book the Wedding Package with Bridal Makeup.", tag: "Free" },
            { icon: LuPlane, title: "Honeymoon package", desc: "Complimentary for the first 10 couples who book the Premium Package.", tag: "First 10" },
        ],
    },
    {
        brand: BRAND_APP,
        kicker: "Digital products",
        items: [
            { icon: LuPercent, title: `25% off the ${BRAND_APP} app`, desc: "Applies to every app purchase made this festival season.", tag: "25% off" },
            { icon: LuImages, title: "Premium digital album", desc: "Normally exclusive to the Premium Package — free this season.", tag: "Free" },
            { icon: LuPalette, title: "Custom-designed template", desc: "Your template, tailored to your vision with a premium finish.", tag: "Premium" },
            { icon: LuCode, title: "Website & software pricing", desc: "Special pricing for the first 25 customers — for yourself or anyone you refer.", tag: "First 25" },
        ],
    },
];

/* ───────────────────────── Helpers ───────────────────────── */
type Mode = "snow" | "fireworks" | "embers";
const SCENE_MS = 7500;
const r1 = (n: number) => Math.round(n * 10) / 10;
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pts = (cx: number, cy: number, R: number, r: number, n = 5) =>
    Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / n, rr = i % 2 ? r : R; return `${r1(cx + rr * Math.cos(a))},${r1(cy + rr * Math.sin(a))}`; }).join(" ");

function pine(x: number, base: number, h: number, w: number): string {
    const top = base - h;
    const right: [number, number][] = [];
    for (let t = 0; t < 4; t++) {
        const y = top + ((t + 1) * h) / 4, xr = x + (w / 2) * ((t + 1) / 4);
        right.push([xr, y]);
        if (t < 3) right.push([x + (xr - x) * 0.55, y - h * 0.02]);
    }
    const left = right.map(([a, b]) => [2 * x - a, b] as [number, number]).reverse();
    return "M" + [[x, top] as [number, number], ...right, ...left].map(([a, b]) => `${r1(a)} ${r1(b)}`).join("L") + "Z";
}
function forest(seed: number, from: number, to: number, step: number, base: number, hMin: number, hMax: number): string {
    let d = "";
    for (let x = from, i = 0; x <= to; x += step, i++) {
        const h = hMin + rnd(seed + i) * (hMax - hMin);
        d += pine(x + (rnd(seed + i + 60) - 0.5) * step * 0.5, base + (rnd(seed + i + 90) - 0.5) * 14, h, h * (0.42 + rnd(seed + i + 30) * 0.12));
    }
    return d;
}
type Bld = { x: number; w: number; h: number };
function skyline(seed: number, wMin: number, wMax: number, hMin: number, hMax: number): Bld[] {
    const out: Bld[] = []; let x = -10, i = 0;
    while (x < 1010) { const w = wMin + rnd(seed + i) * (wMax - wMin); out.push({ x, w, h: hMin + rnd(seed + i + 40) * (hMax - hMin) }); x += w + 2; i++; }
    return out;
}
function palm(x: number, base: number, h: number, lean: number, sc: number) {
    const tx = x + lean, ty = base - h;
    const fronds = [-178, -152, -126, -100, -76, -52, -28, -4].map((a, i) => {
        const rad = (a * Math.PI) / 180, L = 125 * sc;
        const ex = tx + L * Math.cos(rad), ey = ty + L * Math.sin(rad) + L * 0.38;
        const cx = tx + L * 0.55 * Math.cos(rad), cy = ty + L * 0.55 * Math.sin(rad) - L * 0.32;
        return `M${r1(tx)} ${r1(ty)} Q${r1(cx)} ${r1(cy)} ${r1(ex)} ${r1(ey)}`;
    });
    return { trunk: `M${x} ${base} C${r1(x + lean * 0.2)} ${r1(base - h * 0.4)} ${r1(x + lean * 0.9)} ${r1(base - h * 0.62)} ${tx} ${ty}`, fronds, sc };
}

const STARS = Array.from({ length: 40 }, (_, i) => ({ x: rnd(i) * 1000, y: rnd(i + 50) * 360, r: 0.6 + rnd(i + 99) * 1.5, d: rnd(i + 7) * 4 }));
const FOREST_FAR = forest(1, -20, 1020, 34, 545, 70, 120);
const FOREST_MID = forest(11, -30, 1030, 46, 612, 110, 180);
const FOREST_FRONT = [pine(40, 820, 540, 270), pine(140, 820, 400, 200), pine(968, 820, 580, 290), pine(870, 820, 420, 210)].join("");
const TREE = { x: 640, base: 705, h: 450, w: 320 };
const LIGHT_COL = ["#ffd98a", "#fff6e6", "#ff9f7a", "#9ed8ff"];
const LIGHTS: { x: number; y: number; c: string; d: number }[] = [];
for (let L = 1; L <= 7; L++) {
    const y = TREE.base - TREE.h + (L * TREE.h) / 8.2, hw = (TREE.w / 2) * ((y - (TREE.base - TREE.h)) / TREE.h) * 0.78, n = 3 + L;
    for (let k = 0; k < n; k++) {
        const f = k / (n - 1);
        LIGHTS.push({ x: r1(TREE.x - hw + 2 * hw * f), y: r1(y + Math.sin(f * Math.PI) * 13), c: LIGHT_COL[(L + k) % 4], d: rnd(L * 9 + k) * 3 });
    }
}
const NY_FAR = skyline(21, 40, 86, 110, 250);
const NY_NEAR = skyline(41, 52, 104, 150, 330);
const PONGAL_PALMS = [palm(105, 720, 440, 34, 1.15), palm(215, 720, 330, -22, 0.8), palm(905, 720, 410, -28, 1.05), palm(815, 720, 300, 20, 0.75)];
const KOLAM = (() => { let d = ""; for (let i = 0; i <= 240; i++) { const t = (i / 240) * Math.PI * 2, r = 150 * Math.cos(4 * t); d += `${i ? "L" : "M"}${r1(r * Math.cos(t))} ${r1(r * Math.sin(t))}`; } return d; })();

/* ───────────────────────── Canvas FX ───────────────────────── */
type P = { x: number; y: number; vx: number; vy: number; life: number; c: string; s: number };
const FW = ["#f7e2ad", "#e8c77a", "#ff9f7a", "#bfe3ff", "#ffffff"];

function SceneCanvas({ mode }: { mode: Mode }) {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        const host = canvas?.parentElement;
        const ctx = canvas?.getContext("2d", { alpha: true });
        if (!canvas || !host || !ctx) return;

        let width = 0;
        let height = 0;
        let dpr = 1;
        let raf = 0;
        let previousTime = 0;
        let nextLaunch = 0;
        let inView = false;
        let pageVisible = !document.hidden;
        let disposed = false;

        const MAX_SPARKS = 320;
        const MAX_ROCKETS = 4;
        const sparks: P[] = [];
        const rockets: P[] = [];

        const flakes = Array.from(
            { length: mode === "snow" ? 105 : 0 },
            () => ({ x: Math.random(), y: Math.random(), z: Math.random(), p: Math.random() * 6.28 }),
        );
        const bokeh = Array.from(
            { length: mode === "snow" ? 7 : 0 },
            (_, i) => ({
                x: Math.random(),
                y: 0.5 + Math.random() * 0.5,
                r: 18 + Math.random() * 42,
                p: i,
                c: i % 2 ? "255,217,138" : "255,159,122",
            }),
        );

        const resize = () => {
            const nextWidth = host.clientWidth;
            const nextHeight = host.clientHeight;
            if (!nextWidth || !nextHeight) return;

            width = nextWidth;
            height = nextHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);

            const pixelWidth = Math.round(width * dpr);
            const pixelHeight = Math.round(height * dpr);

            if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
                canvas.width = pixelWidth;
                canvas.height = pixelHeight;
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            }
        };

        const addSpark = (particle: P) => {
            if (sparks.length >= MAX_SPARKS) sparks.splice(0, sparks.length - MAX_SPARKS + 1);
            sparks.push(particle);
        };

        const burst = (rocket: P, scale: number) => {
            const count = 72;
            const ring = Math.random() < 0.4;
            const colorA = FW[(Math.random() * FW.length) | 0];
            const colorB = FW[(Math.random() * FW.length) | 0];

            for (let i = 0; i < count; i++) {
                const angle = (i / count) * 6.283;
                const velocity = (ring ? 3.2 : 1.1 + Math.random() * 3.4) * scale;
                addSpark({
                    x: rocket.x,
                    y: rocket.y,
                    vx: Math.cos(angle) * velocity,
                    vy: Math.sin(angle) * velocity,
                    life: 1,
                    c: i % 3 === 0 ? colorB : colorA,
                    s: scale,
                });
            }
        };

        const draw = (time: number) => {
            if (disposed || !inView || !pageVisible) {
                raf = 0;
                return;
            }

            raf = requestAnimationFrame(draw);
            const dt = Math.min((time - (previousTime || time)) / 16.67, 2.5);
            previousTime = time;

            const scale = Math.max(width / 1000, height / 800);
            const offsetX = (width - 1000 * scale) / 2;
            const offsetY = height - 800 * scale;
            const mapX = (x: number) => offsetX + x * scale;
            const mapY = (y: number) => offsetY + y * scale;

            if (mode === "fireworks") {
                ctx.globalCompositeOperation = "destination-out";
                ctx.fillStyle = "rgba(0,0,0,0.16)";
                ctx.fillRect(0, 0, width, height);
                ctx.globalCompositeOperation = "lighter";

                if (time > nextLaunch && rockets.length < MAX_ROCKETS) {
                    const count = Math.random() < 0.2 ? 2 : 1;
                    for (let i = 0; i < count && rockets.length < MAX_ROCKETS; i++) {
                        rockets.push({
                            x: mapX(220 + Math.random() * 640),
                            y: mapY(690),
                            vx: (Math.random() - 0.5) * 0.7,
                            vy: -(6.5 + Math.random() * 2.2) * scale,
                            life: mapY(90 + Math.random() * 300),
                            c: "#fff3cf",
                            s: scale,
                        });
                    }
                    nextLaunch = time + 850 + Math.random() * 850;
                }

                for (let i = rockets.length - 1; i >= 0; i--) {
                    const rocket = rockets[i];
                    rocket.x += rocket.vx * dt;
                    rocket.y += rocket.vy * dt;
                    rocket.vy *= 0.986;

                    ctx.globalAlpha = 1;
                    ctx.fillStyle = rocket.c;
                    ctx.beginPath();
                    ctx.arc(rocket.x, rocket.y, 2, 0, 6.283);
                    ctx.fill();

                    if (rocket.y <= rocket.life || rocket.vy > -1.3 * scale) {
                        burst(rocket, scale);
                        rockets.splice(i, 1);
                    }
                }

                for (let i = sparks.length - 1; i >= 0; i--) {
                    const particle = sparks[i];
                    particle.vx *= 0.984;
                    particle.vy = particle.vy * 0.984 + 0.04 * dt * particle.s;
                    particle.x += particle.vx * dt;
                    particle.y += particle.vy * dt;
                    particle.life -= 0.011 * dt;

                    if (particle.life <= 0) {
                        sparks.splice(i, 1);
                        continue;
                    }

                    ctx.fillStyle = particle.c;
                    ctx.globalAlpha = particle.life * 0.16;
                    ctx.beginPath();
                    ctx.arc(particle.x, particle.y, (3 + particle.life * 2.5) * particle.s, 0, 6.283);
                    ctx.fill();

                    ctx.globalAlpha = particle.life;
                    ctx.beginPath();
                    ctx.arc(particle.x, particle.y, (0.9 + particle.life) * particle.s, 0, 6.283);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
            } else if (mode === "snow") {
                ctx.clearRect(0, 0, width, height);
                ctx.globalCompositeOperation = "lighter";

                for (const light of bokeh) {
                    light.p += 0.003 * dt;
                    const x = (light.x + Math.sin(light.p) * 0.03) * width;
                    const y = light.y * height + Math.cos(light.p * 1.3) * 14;
                    const gradient = ctx.createRadialGradient(x, y, 0, x, y, light.r * scale);
                    gradient.addColorStop(0, `rgba(${light.c},.16)`);
                    gradient.addColorStop(1, `rgba(${light.c},0)`);
                    ctx.fillStyle = gradient;
                    ctx.beginPath();
                    ctx.arc(x, y, light.r * scale, 0, 6.283);
                    ctx.fill();
                }

                ctx.globalCompositeOperation = "source-over";
                ctx.fillStyle = "#ffffff";

                for (const flake of flakes) {
                    flake.y += (0.00035 + flake.z * 0.0012) * dt;
                    flake.p += 0.01 * dt;
                    if (flake.y > 1.03) {
                        flake.y = -0.03;
                        flake.x = Math.random();
                    }

                    ctx.globalAlpha = 0.3 + flake.z * 0.6;
                    ctx.beginPath();
                    ctx.arc(
                        flake.x * width + Math.sin(flake.p) * (8 + flake.z * 22),
                        flake.y * height,
                        (0.8 + flake.z * 2.8) * Math.max(scale, 0.8),
                        0,
                        6.283,
                    );
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
            } else {
                ctx.clearRect(0, 0, width, height);
                ctx.globalCompositeOperation = "lighter";

                if (Math.random() < 0.45 * dt && sparks.length < 90) {
                    addSpark({
                        x: mapX(640 + (Math.random() - 0.5) * 120),
                        y: mapY(556),
                        vx: (Math.random() - 0.5) * 0.5,
                        vy: -(0.5 + Math.random() * 1.6) * scale,
                        life: 1,
                        c: ["#ffb347", "#ff7a3d", "#ffe29a"][(Math.random() * 3) | 0],
                        s: scale,
                    });
                }

                for (let i = sparks.length - 1; i >= 0; i--) {
                    const particle = sparks[i];
                    particle.x += (particle.vx + Math.sin(particle.y * 0.05) * 0.4) * dt;
                    particle.y += particle.vy * dt;
                    particle.life -= 0.005 * dt;

                    if (particle.life <= 0) {
                        sparks.splice(i, 1);
                        continue;
                    }

                    ctx.fillStyle = particle.c;
                    ctx.globalAlpha = particle.life * 0.22;
                    ctx.beginPath();
                    ctx.arc(particle.x, particle.y, (3 + particle.life * 2) * particle.s, 0, 6.283);
                    ctx.fill();

                    ctx.globalAlpha = particle.life;
                    ctx.beginPath();
                    ctx.arc(particle.x, particle.y, (0.9 + particle.life) * particle.s, 0, 6.283);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
            }
        };

        const start = () => {
            if (disposed || !inView || !pageVisible || raf) return;
            previousTime = 0;
            raf = requestAnimationFrame(draw);
        };

        const stop = () => {
            if (raf) cancelAnimationFrame(raf);
            raf = 0;
            previousTime = 0;
        };

        const intersectionObserver = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            if (inView) start();
            else stop();
        }, { threshold: 0.01 });

        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(host);
        intersectionObserver.observe(host);
        resize();

        const onVisibilityChange = () => {
            pageVisible = !document.hidden;
            if (pageVisible) start();
            else stop();
        };
        document.addEventListener("visibilitychange", onVisibilityChange);

        return () => {
            disposed = true;
            stop();
            resizeObserver.disconnect();
            intersectionObserver.disconnect();
            document.removeEventListener("visibilitychange", onVisibilityChange);
            sparks.length = 0;
            rockets.length = 0;
        };
    }, [mode]);

    return <canvas ref={ref} className="fo-canvas" aria-hidden="true" />;
}
/* ───────────────────────── Scenes (viewBox 1000 × 800, anchored bottom) ───────────────────────── */
const SVG_PROPS = { viewBox: "0 0 1000 800", preserveAspectRatio: "xMidYMax slice", className: "fo-svg", "aria-hidden": true } as const;

function ChristmasScene() {
    return (
        <svg {...SVG_PROPS}>
            <defs>
                <linearGradient id="cx-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#040b1d" /><stop offset=".55" stopColor="#0d2a4d" /><stop offset="1" stopColor="#3b6a93" /></linearGradient>
                <linearGradient id="cx-snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e6f0fb" /><stop offset=".4" stopColor="#8fb0d4" /><stop offset="1" stopColor="#355a85" /></linearGradient>
                <linearGradient id="cx-tree" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0a3a38" /><stop offset=".55" stopColor="#146659" /><stop offset="1" stopColor="#07302f" /></linearGradient>
                <radialGradient id="cx-moon"><stop offset="0" stopColor="#fff6e0" stopOpacity=".5" /><stop offset="1" stopColor="#fff6e0" stopOpacity="0" /></radialGradient>
                <radialGradient id="cx-glow"><stop offset="0" stopColor="#ffd98a" stopOpacity=".75" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
            </defs>
            <rect width="1000" height="800" fill="url(#cx-sky)" />
            {STARS.map((s, i) => <circle key={i} className="fo-tw" cx={s.x} cy={s.y} r={s.r} fill="#fff" style={{ animationDelay: `${s.d}s` }} />)}
            <circle cx="800" cy="160" r="190" fill="url(#cx-moon)" />
            <circle cx="800" cy="160" r="52" fill="#fff6e0" />
            <circle cx="800" cy="160" r="92" fill="none" stroke="#fff6e0" strokeOpacity=".16" />
            <path className="fo-par p1" d="M-40 480 L120 370 L240 450 L380 330 L520 450 L660 360 L800 460 L930 380 L1040 450 V800 H-40Z" fill="#17406a" opacity=".85" />
            <path className="fo-par p1" d={FOREST_FAR} fill="#0f2c4b" />
            <path className="fo-par p2" d={FOREST_MID} fill="#0a2038" />
            <path d="M0 668 Q220 646 430 664 T1000 650 V800 H0Z" fill="url(#cx-snow)" />
            {/* cabin */}
            <g>
                <circle cx="200" cy="632" r="78" fill="url(#cx-glow)" />
                <rect x="140" y="604" width="130" height="68" fill="#08121f" />
                <polygon points="126,606 205,550 284,606" fill="#08121f" />
                <rect x="236" y="556" width="16" height="36" fill="#08121f" />
                <rect className="fo-tw" x="160" y="622" width="30" height="26" rx="2" fill="#ffd98a" style={{ animationDuration: "5s" }} />
                <rect x="224" y="630" width="28" height="42" rx="2" fill="#050c16" />
                {[0, 1, 2].map((i) => <circle key={i} className="fo-smoke" cx="244" cy="548" r="9" fill="#cfe0f2" opacity=".5" style={{ animationDelay: `${i * 1.4}s` }} />)}
            </g>
            {/* hero tree */}
            <circle cx={TREE.x} cy="560" r="260" fill="url(#cx-glow)" opacity=".18" />
            <path d={pine(TREE.x, TREE.base, TREE.h, TREE.w)} fill="url(#cx-tree)" stroke="#ffd98a" strokeOpacity=".22" />
            {LIGHTS.map((l, i) => (
                <g key={i} className="fo-tw" style={{ animationDelay: `${l.d}s` }}>
                    <circle cx={l.x} cy={l.y} r="13" fill="url(#cx-glow)" /><circle cx={l.x} cy={l.y} r="3.4" fill={l.c} />
                </g>
            ))}
            <g className="fo-rays" style={{ transformOrigin: `${TREE.x}px ${TREE.base - TREE.h - 4}px` }}>
                {[0, 45, 90, 135].map((a) => <line key={a} x1={TREE.x - 64} y1={TREE.base - TREE.h - 4} x2={TREE.x + 64} y2={TREE.base - TREE.h - 4} stroke="#ffd98a" strokeOpacity=".5" strokeWidth="1.5" transform={`rotate(${a} ${TREE.x} ${TREE.base - TREE.h - 4})`} />)}
            </g>
            <circle cx={TREE.x} cy={TREE.base - TREE.h - 4} r="46" fill="url(#cx-glow)" />
            <polygon className="fo-star" points={pts(TREE.x, TREE.base - TREE.h - 4, 22, 9)} fill="#ffe7a3" />
            <path d="M470 742 Q640 706 810 742 V800 H470Z" fill="#dbe8f6" />
            <g><rect x="512" y="712" width="62" height="42" rx="3" fill="#a3402f" /><rect x="539" y="712" width="8" height="42" fill="#f3d58a" /></g>
            <g><rect x="700" y="706" width="72" height="48" rx="3" fill="#134a4c" /><rect x="732" y="706" width="8" height="48" fill="#f3d58a" /></g>
            <g><rect x="580" y="730" width="42" height="28" rx="3" fill="#2a4b7c" /><rect x="597" y="730" width="7" height="28" fill="#fff6e6" /></g>
            <path className="fo-par p3" d={FOREST_FRONT} fill="#040a14" />
        </svg>
    );
}

function NewYearScene() {
    return (
        <svg {...SVG_PROPS}>
            <defs>
                <linearGradient id="ny-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#03071a" /><stop offset=".6" stopColor="#0c1d44" /><stop offset="1" stopColor="#3a4d85" /></linearGradient>
                <linearGradient id="ny-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff3cf" /><stop offset=".55" stopColor="#e8c77a" /><stop offset="1" stopColor="#c98f4a" /></linearGradient>
                <linearGradient id="ny-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#13284f" /><stop offset="1" stopColor="#030812" /></linearGradient>
                <radialGradient id="ny-horizon"><stop offset="0" stopColor="#f2c879" stopOpacity=".55" /><stop offset="1" stopColor="#f2c879" stopOpacity="0" /></radialGradient>
                <filter id="ny-blur"><feGaussianBlur stdDeviation="10" /></filter>
            </defs>
            <rect width="1000" height="800" fill="url(#ny-sky)" />
            {STARS.slice(0, 28).map((s, i) => <circle key={i} className="fo-tw" cx={s.x} cy={s.y * 0.9} r={s.r * 0.8} fill="#fff" style={{ animationDelay: `${s.d}s` }} />)}
            <ellipse cx="500" cy="690" rx="560" ry="150" fill="url(#ny-horizon)" />
            <circle className="fo-rays" cx="500" cy="300" r="205" fill="none" stroke="#e8c77a" strokeOpacity=".3" strokeDasharray="2 9" style={{ transformOrigin: "500px 300px" }} />
            <text x="500" y="352" textAnchor="middle" className="fo-year" fontSize="230" fill="#e8c77a" opacity=".55" filter="url(#ny-blur)">2027</text>
            <text x="500" y="352" textAnchor="middle" className="fo-year fo-zoom" fontSize="230" fill="url(#ny-gold)">2027</text>
            <g className="fo-par p1">
                {NY_FAR.map((b, i) => <rect key={i} x={b.x} y={690 - b.h} width={b.w} height={b.h} fill="#0d1d42" />)}
            </g>
            <g className="fo-par p2">
                {NY_NEAR.map((b, i) => {
                    const cols = Math.floor((b.w - 14) / 14), rows = Math.floor((b.h - 20) / 22);
                    return (
                        <g key={i}>
                            <rect x={b.x} y={690 - b.h} width={b.w} height={b.h + 20} fill="#050b1f" />
                            {Array.from({ length: rows * cols }, (_, k) => {
                                const c = k % cols, r = Math.floor(k / cols);
                                return rnd(i * 50 + k) > 0.52 ? <rect key={k} className={rnd(k + i) > 0.75 ? "fo-tw" : undefined} x={b.x + 8 + c * 14} y={690 - b.h + 12 + r * 22} width="6" height="9" fill="#f2c879" opacity=".8" style={{ animationDelay: `${rnd(k) * 4}s` }} /> : null;
                            })}
                        </g>
                    );
                })}
                <rect x="738" y="300" width="36" height="400" fill="#050b1f" />
                <polygon points="738,300 756,214 774,300" fill="#050b1f" /><rect x="754" y="170" width="4" height="48" fill="#050b1f" />
                <circle className="fo-beacon" cx="756" cy="168" r="5" fill="#ff9f7a" />
            </g>
            <rect y="690" width="1000" height="110" fill="url(#ny-water)" />
            {NY_NEAR.slice(0, 12).map((b, i) => <rect key={i} className="fo-tw" x={b.x} y="692" width={b.w} height={Math.min(b.h * 0.3, 90)} fill="#f2c879" opacity=".07" style={{ animationDelay: `${i * 0.3}s`, animationDuration: "4s" }} />)}
            {Array.from({ length: 14 }, (_, i) => <rect key={i} className="fo-ripple" x={100 + rnd(i) * 800} y={700 + i * 7} width={40 + rnd(i + 3) * 90} height="1.4" fill="#f7e2ad" opacity=".22" style={{ animationDelay: `${-i * 0.7}s` }} />)}
        </svg>
    );
}

function Cane({ x, h, tilt, delay }: { x: number; h: number; tilt: number; delay: number }) {
    return (
        <g transform={`translate(${x} 712) rotate(${tilt})`}>
            <g className="fo-sway" style={{ animationDelay: `${delay}s` }}>
                <line x1="0" y1="0" x2="0" y2={-h} stroke="url(#pg-cane)" strokeWidth="15" strokeLinecap="round" />
                {Array.from({ length: Math.floor(h / 46) }, (_, i) => <line key={i} x1="-8" y1={-(i + 1) * 46} x2="8" y2={-(i + 1) * 46} stroke="#f2c879" strokeWidth="2.5" strokeLinecap="round" opacity=".85" />)}
                <path d={`M0 ${-h + 6} C -30 ${-h - 28} -72 ${-h - 30} -104 ${-h - 8} C -64 ${-h - 12} -28 ${-h - 2} 0 ${-h + 6}Z`} fill="#2f7a3c" />
                <path d={`M0 ${-h + 6} C 30 ${-h - 36} 70 ${-h - 48} 100 ${-h - 30} C 64 ${-h - 26} 28 ${-h - 8} 0 ${-h + 6}Z`} fill="#3f9a4d" />
                <path d={`M0 ${-h + 4} C -6 ${-h - 28} -2 ${-h - 58} 6 ${-h - 80} C 14 ${-h - 54} 8 ${-h - 26} 0 ${-h + 4}Z`} fill="#5cbd6a" />
            </g>
        </g>
    );
}

function PongalScene() {
    const rays = Array.from({ length: 18 }, (_, i) => {
        const a = (i * 20 * Math.PI) / 180, da = (3.2 * Math.PI) / 180, R = 760;
        return `M500 520 L${r1(500 + R * Math.cos(a - da))} ${r1(520 + R * Math.sin(a - da))} L${r1(500 + R * Math.cos(a + da))} ${r1(520 + R * Math.sin(a + da))}Z`;
    }).join("");
    return (
        <svg {...SVG_PROPS}>
            <defs>
                <linearGradient id="pg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#140b2c" /><stop offset=".38" stopColor="#4d1f50" /><stop offset=".62" stopColor="#b9434b" /><stop offset=".85" stopColor="#f08a45" /><stop offset="1" stopColor="#ffd08a" /></linearGradient>
                <radialGradient id="pg-sun"><stop offset="0" stopColor="#fff3c4" /><stop offset=".55" stopColor="#ffc86b" /><stop offset="1" stopColor="#ff9a4d" /></radialGradient>
                <radialGradient id="pg-halo"><stop offset="0" stopColor="#ffd08a" stopOpacity=".7" /><stop offset="1" stopColor="#ffd08a" stopOpacity="0" /></radialGradient>
                <radialGradient id="pg-ray" gradientUnits="userSpaceOnUse" cx="500" cy="520" r="760"><stop offset="0" stopColor="#ffe3a0" stopOpacity=".34" /><stop offset="1" stopColor="#ffe3a0" stopOpacity="0" /></radialGradient>
                <linearGradient id="pg-field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3b552" /><stop offset=".45" stopColor="#b8782a" /><stop offset="1" stopColor="#4a2e12" /></linearGradient>
                <linearGradient id="pg-earth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2e130d" /><stop offset="1" stopColor="#0d0406" /></linearGradient>
                <linearGradient id="pg-pot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3a100a" /><stop offset=".5" stopColor="#b5481f" /><stop offset="1" stopColor="#2c0b07" /></linearGradient>
                <radialGradient id="pg-potglow" gradientUnits="userSpaceOnUse" cx="640" cy="700" r="120"><stop offset="0" stopColor="#ffb25a" stopOpacity=".75" /><stop offset="1" stopColor="#ffb25a" stopOpacity="0" /></radialGradient>
                <radialGradient id="pg-fire"><stop offset="0" stopColor="#ff9a3d" stopOpacity=".6" /><stop offset="1" stopColor="#ff9a3d" stopOpacity="0" /></radialGradient>
                <linearGradient id="pg-cane" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2a0c34" /><stop offset=".5" stopColor="#8a3a74" /><stop offset="1" stopColor="#2a0c34" /></linearGradient>
                <linearGradient id="pg-flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ff5a1f" /><stop offset="1" stopColor="#ffe08a" /></linearGradient>
                <linearGradient id="pg-steam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
                <filter id="pg-blur"><feGaussianBlur stdDeviation="9" /></filter>
            </defs>
            <rect width="1000" height="800" fill="url(#pg-sky)" />
            <circle cx="500" cy="520" r="360" fill="url(#pg-halo)" />
            <g className="fo-rays slow" style={{ transformOrigin: "500px 520px" }}><path d={rays} fill="url(#pg-ray)" /></g>
            <g className="fo-sunrise"><circle cx="500" cy="520" r="132" fill="url(#pg-sun)" /></g>
            {[0, 1, 2, 3].map((i) => (
                <g key={i} transform={`translate(0 ${150 + i * 46})`}>
                    <path className="fo-fly" d="M0 0 q8 -9 16 0 q8 -9 16 0" fill="none" stroke="#2a0f26" strokeWidth="2" strokeLinecap="round" style={{ animationDelay: `${-i * 4.5}s`, animationDuration: `${17 + i * 3}s` }} />
                </g>
            ))}
            <path className="fo-par p1" d="M-40 560 L-40 512 Q150 486 320 516 T640 510 T1040 504 V560Z" fill="#4a1c40" />
            <g fill="#331232" className="fo-par p1">
                {Array.from({ length: 16 }, (_, i) => { const x = 20 + i * 62 + rnd(i) * 24, y = 508 + rnd(i + 9) * 10; return <g key={i}><rect x={x} y={y - 22} width="3" height="24" /><ellipse cx={x + 1.5} cy={y - 28} rx="12" ry="7" /></g>; })}
            </g>
            <rect y="546" width="1000" height="260" fill="url(#pg-field)" />
            <ellipse cx="500" cy="566" rx="300" ry="34" fill="url(#pg-halo)" />
            <g className="fo-tw" style={{ animationDuration: "6s" }}>
                {Array.from({ length: 26 }, (_, i) => <line key={i} x1="500" y1="548" x2={-500 + i * 80} y2="800" stroke="#ffeab0" strokeOpacity=".3" strokeWidth="1.4" />)}
            </g>
            <path d="M-40 706 Q300 672 560 694 T1040 680 V800 H-40Z" fill="url(#pg-earth)" />
            {PONGAL_PALMS.map((p, i) => (
                <g key={i} className="fo-par p3" style={{ animationDelay: `${-i * 2}s` }}>
                    <g className="fo-sway" style={{ animationDelay: `${-i * 1.3}s` }}>
                        <path d={p.trunk} stroke="#180913" strokeWidth={17 * p.sc} strokeLinecap="round" fill="none" />
                        {p.fronds.map((d, k) => <g key={k}><path d={d} stroke="#180913" strokeWidth={3 * p.sc} fill="none" strokeLinecap="round" /><path d={d} stroke="#180913" strokeWidth={15 * p.sc} fill="none" strokeDasharray="2.6 2.4" /></g>)}
                    </g>
                </g>
            ))}
            <Cane x={330} h={250} tilt={-9} delay={-1} /><Cane x={366} h={340} tilt={-5} delay={0} /><Cane x={402} h={300} tilt={-1} delay={-2.2} /><Cane x={438} h={360} tilt={4} delay={-1.5} /><Cane x={470} h={270} tilt={9} delay={-0.6} />
            <g transform="translate(640 764) scale(1 .26)">
                <path className="fo-draw" d={KOLAM} pathLength={1} fill="none" stroke="#fff3cf" strokeWidth="3.2" strokeLinejoin="round" />
                <circle cx="0" cy="0" r="172" fill="none" stroke="#f2c879" strokeOpacity=".7" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round" />
            </g>
            <circle cx="640" cy="690" r="150" fill="url(#pg-fire)" />
            <ellipse cx="640" cy="700" rx="34" ry="22" fill="#1b0b11" />
            <g transform="translate(640 722)">
                {[-34, 0, 34].map((dx, i) => <g key={i} transform={`translate(${dx} 0) scale(${i === 1 ? 1.2 : 0.9})`}><path className="fo-flame" d="M0 0 C -14 -18 -6 -34 0 -58 C 8 -34 16 -18 0 0Z" fill="url(#pg-flame)" style={{ animationDelay: `${i * 0.22}s` }} /></g>)}
            </g>
            <path d="M560 560 C 540 604 548 686 640 702 C 732 686 740 604 720 560Z" fill="url(#pg-pot)" />
            <path d="M560 560 C 540 604 548 686 640 702 C 732 686 740 604 720 560Z" fill="url(#pg-potglow)" />
            <path d="M552 588 Q640 606 728 588" stroke="#f7e2ad" strokeWidth="4" fill="none" />
            <path d="M548 622 Q640 644 732 622" stroke="#fff3cf" strokeOpacity=".85" strokeWidth="3" fill="none" />
            <path d="M552 652 Q640 674 728 652" stroke="#ff9f7a" strokeWidth="3" fill="none" />
            <ellipse cx="640" cy="560" rx="82" ry="15" fill="#c9602f" stroke="#ffd9a0" />
            <g>
                <path d="M566 584 C 524 566 504 528 514 488 C 542 516 564 546 566 584Z" fill="#3f9a4d" />
                <path d="M564 586 C 506 580 476 548 474 512 C 514 528 548 548 564 586Z" fill="#2f7a3c" />
                <g transform="translate(1280 0) scale(-1 1)"><path d="M566 584 C 524 566 504 528 514 488 C 542 516 564 546 566 584Z" fill="#3f9a4d" /><path d="M564 586 C 506 580 476 548 474 512 C 514 528 548 548 564 586Z" fill="#2f7a3c" /></g>
            </g>
            <path className="fo-spill" d="M566 558 C 553 586 572 606 560 642 C 580 628 592 594 586 562Z" fill="#fff3d8" />
            <path className="fo-spill" style={{ animationDelay: "-.9s" }} d="M714 558 C 727 586 708 606 720 642 C 700 628 688 594 694 562Z" fill="#fff3d8" />
            <ellipse className="fo-froth" cx="640" cy="552" rx="74" ry="20" fill="#fff3d8" />
            {[[608, 540, 13], [642, 530, 16], [674, 542, 12], [626, 518, 9], [660, 516, 8]].map(([x, y, r], i) => <circle key={i} className="fo-bubble" cx={x} cy={y} r={r} fill="#fff3d8" style={{ animationDelay: `${i * 0.35}s` }} />)}
            {[0, 1, 2].map((i) => <ellipse key={i} className="fo-steam" cx={610 + i * 30} cy="500" rx="26" ry="38" fill="url(#pg-steam)" filter="url(#pg-blur)" style={{ animationDelay: `${i * 1.1}s` }} />)}
            <ellipse cx="588" cy="712" rx="36" ry="22" fill="#170a0f" /><ellipse cx="692" cy="712" rx="36" ry="22" fill="#170a0f" />
        </svg>
    );
}

const SCENES: { id: string; name: string; greeting: string; tamil?: boolean; icon: IconType; Scene: () => ReactElement; mode: Mode; g1: string; g2: string }[] = [
    { id: "xmas", name: "Christmas", greeting: "Merry Christmas", icon: LuTreePine, Scene: ChristmasScene, mode: "snow", g1: "#dff0ff", g2: "#f2c879" },
    { id: "ny", name: "New Year", greeting: "Happy New Year", icon: LuSparkles, Scene: NewYearScene, mode: "fireworks", g1: "#f7e2ad", g2: "#ff9f7a" },
    { id: "pongal", name: "Pongal", greeting: "பொங்கலோ பொங்கல்!", tamil: true, icon: LuSun, Scene: PongalScene, mode: "embers", g1: "#ffb48a", g2: "#f7e2ad" },
];

/* ───────────────────────── Headline ───────────────────────── */
function Line({ text, italic, delay, reduce }: { text: string; italic?: boolean; delay: number; reduce: boolean }) {
    return (
        <span className={`fo-line${italic ? " it" : ""}`}>
            <motion.span initial={reduce ? false : { y: "108%" }} animate={{ y: "0%" }} transition={{ duration: 1, delay, ease: [0.2, 0.85, 0.2, 1] }}>{text}</motion.span>
        </span>
    );
}

/* ───────────────────────── Reusable UI components ───────────────────────── */

function FestivalTimeline({
    active,
    playing,
    running,
    reduce,
    onSelect,
    onTogglePlay,
}: {
    active: number;
    playing: boolean;
    running: boolean;
    reduce: boolean;
    onSelect: (index: number) => void;
    onTogglePlay: () => void;
}) {
    return (
        <div className="fo-timeline-wrap" data-running={running} data-reduced={reduce}>
            <div className="fo-timeline" role="tablist" aria-label="Festival scenes">
                {SCENES.map((scene, index) => (
                    <button
                        key={scene.id}
                        type="button"
                        role="tab"
                        aria-selected={index === active}
                        aria-label={`Show ${scene.name} scene`}
                        tabIndex={index === active ? 0 : -1}
                        className={index === active ? "on" : ""}
                        onClick={() => onSelect(index)}
                    >
                        <span className="bar" aria-hidden="true">
                            {index < active && <span className="full" />}
                            {index === active && (
                                <span key={`${scene.id}-${active}-${running}`} className="fill" />
                            )}
                        </span>
                        <span className="lab">
                            <scene.icon size={15} aria-hidden="true" />
                            {scene.name}
                        </span>
                    </button>
                ))}
            </div>

            {/* <button
                type="button"
                className="fo-play-toggle"
                onClick={onTogglePlay}
                disabled={reduce}
                aria-label={playing ? "Pause festival slideshow" : "Play festival slideshow"}
                title={playing ? "Pause slideshow" : "Play slideshow"}
            >
                {playing ? <LuPause size={16} /> : <LuPlay size={16} />}
            </button> */}
        </div>
    );
}

function OfferItem({ item }: { item: Offer }) {
    const Icon = item.icon;

    return (
        <>
            <em className="fo-ico" aria-hidden="true">
                <Icon size={20} />
            </em>
            <div className="fo-offer-copy">
                <b>{item.title}</b>
                <span>{item.desc}</span>
            </div>
            <i className="fo-tag">{item.tag}</i>
        </>
    );
}

function OfferPanel({
    row,
    index,
    reduce,
}: {
    row: (typeof ROWS)[number];
    index: number;
    reduce: boolean;
}) {
    return (
        <motion.article
            className="fo-panel"
            initial={reduce ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{
                duration: reduce ? 0 : 0.65,
                delay: reduce ? 0 : index * 0.1,
                ease: [0.2, 0.85, 0.2, 1],
            }}
        >
            <header>
                <span className="kick">{row.kicker}</span>
                <h3>{row.brand}</h3>
            </header>

            <ul>
                {row.items.map((item, itemIndex) => (
                    <motion.li
                        key={item.title}
                        initial={reduce ? false : { opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{
                            duration: reduce ? 0 : 0.42,
                            delay: reduce ? 0 : index * 0.08 + itemIndex * 0.055,
                        }}
                    >
                        <OfferItem item={item} />
                    </motion.li>
                ))}
            </ul>
        </motion.article>
    );
}

function OfferPanels({ reduce }: { reduce: boolean }) {
    return (
        <div className="fo-offers">
            <div className="fo-panels">
                {ROWS.map((row, index) => (
                    <OfferPanel
                        key={row.brand}
                        row={row}
                        index={index}
                        reduce={reduce}
                    />
                ))}
            </div>
            <p className="fo-note">Offers are valid for the festival season only.</p>
        </div>
    );
}

/* ───────────────────────── Main component ───────────────────────── */

type FestivalOffersProps = {
    ctaHref?: string;
    ctaLabel?: string;
    className?: string;
};

export default function FestivalOffers({
    ctaHref = "/contact",
    ctaLabel = "Contact our team",
    className = "",
}: FestivalOffersProps) {
    const reduce = !!useReducedMotion();
    const [active, setActive] = useState(0);
    const [playing, setPlaying] = useState(true);
    const current = SCENES[active];
    const Scene = current.Scene;
    const shouldAutoplay = playing && !reduce;

    useEffect(() => {
        if (!shouldAutoplay) return;

        const timer = window.setTimeout(() => {
            setActive((currentIndex) => (currentIndex + 1) % SCENES.length);
        }, SCENE_MS);

        return () => window.clearTimeout(timer);
    }, [active, shouldAutoplay]);

    useEffect(() => {
        if (reduce) setPlaying(false);
    }, [reduce]);

    const selectScene = (index: number) => {
        setActive(index);
        if (reduce) setPlaying(false);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
        if (event.key === "ArrowRight") {
            event.preventDefault();
            setActive((index) => (index + 1) % SCENES.length);
        } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            setActive((index) => (index - 1 + SCENES.length) % SCENES.length);
        }
    };

    return (
        <section
            className={`fo ${display.variable} ${sans.variable} ${tamil.variable}${className ? ` ${className}` : ""}`}
            aria-label="Festival season offers"
            aria-roledescription="carousel"
            onKeyDown={handleKeyDown}
        >
            <style>{css}</style>

            <div className="fo-card">
                <div className="fo-hero">
                    <div className="fo-stage" aria-hidden="true">
                        <AnimatePresence mode="sync" initial={false}>
                            <motion.div
                                key={current.id}
                                className="fo-scene"
                                initial={reduce ? false : { opacity: 0, scale: 1.035 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: reduce ? 0 : 0.48, ease: "easeOut" }}
                            >
                                <motion.div
                                    className="fo-kb"
                                    initial={false}
                                    animate={reduce ? undefined : {
                                        scale: [1.025, 1.065, 1.025],
                                        x: [-12, 12, -12],
                                        y: [0, -5, 0],
                                    }}
                                    transition={{
                                        duration: 18,
                                        ease: "easeInOut",
                                        repeat: Infinity,
                                        repeatType: "loop",
                                    }}
                                >
                                    <Scene />
                                    {!reduce && <SceneCanvas mode={current.mode} />}
                                </motion.div>
                            </motion.div>
                        </AnimatePresence>

                        <div className="fo-leak" />
                        <div className="fo-film" />

                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={current.id}
                                className={`fo-greet${current.tamil ? " ta" : ""}`}
                                initial={reduce ? false : { y: 12, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: -8, opacity: 0 }}
                                transition={{ duration: reduce ? 0 : 0.45 }}
                            >
                                <current.icon size={20} aria-hidden="true" />
                                {current.greeting}
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    <div className="fo-copy">
                        <div className="fo-live">
                            <b aria-hidden="true" />
                            Festival season · Limited time
                        </div>

                        <h2 className="fo-title" aria-label="Festival Offers">
                            <Line text="Festival" delay={0.1} reduce={reduce} />
                            <Line text="Offers" italic delay={0.22} reduce={reduce} />
                        </h2>

                        <div className="fo-fname-wrap" aria-live="polite">
                            <span className="fo-for">for</span>
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.span
                                    key={current.id}
                                    className="fo-fname"
                                    style={{
                                        "--g1": current.g1,
                                        "--g2": current.g2,
                                    } as CSSProperties}
                                    initial={reduce ? false : { y: 16, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    exit={{ y: -12, opacity: 0 }}
                                    transition={{ duration: reduce ? 0 : 0.38 }}
                                >
                                    {current.name}
                                </motion.span>
                            </AnimatePresence>
                        </div>

                        <p className="fo-p">
                            Complimentary shoots, honeymoons and savings across {BRAND_WEDDING} and {BRAND_APP} — available this festival season only.
                        </p>

                        <div className="fo-actions">
                            <Link className="fo-cta" href={ctaHref}>
                                <span>{ctaLabel}</span>
                                <LuArrowRight size={20} aria-hidden="true" />
                            </Link>
                            <span className="fo-wish">இனிய பண்டிகை வாழ்த்துகள்</span>
                        </div>

                        <FestivalTimeline
                            active={active}
                            playing={playing && !reduce}
                            running={shouldAutoplay}
                            reduce={reduce}
                            onSelect={selectScene}
                            onTogglePlay={() => {
                                if (!reduce) setPlaying((value) => !value);
                            }}
                        />
                    </div>
                </div>

                <OfferPanels reduce={reduce} />
            </div>
        </section>
    );
}
/* ───────────────────────── Styles ───────────────────────── */
const css = `
.fo{--gold:#e8c77a;--gold2:#f7e2ad;--ivory:#fff6e6;--peach:#ff9f7a;
  font-family:var(--font-sans),system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--ivory);
  -webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
.fo *{box-sizing:border-box}
.fo-card{--pad:clamp(22px,3.6vw,76px);position:relative;overflow:hidden;margin:0 auto;
  background:radial-gradient(900px 500px at 8% 0%,rgba(232,199,122,.12),transparent 60%),radial-gradient(800px 500px at 100% 100%,rgba(255,159,122,.1),transparent 60%),
  linear-gradient(160deg,#060f21 0%,#0a1b38 55%,#0e2549 100%);
  box-shadow:0 50px 120px -40px rgba(40,16,10,.55),inset 0 0 0 1px rgba(255,255,255,.07)}

.fo-hero{position:relative;display:flex;flex-direction:column}
.fo-copy{position:relative;z-index:2;display:flex;flex-direction:column;align-items:flex-start;padding:var(--pad)}
.fo-stage{position:relative;overflow:hidden;aspect-ratio:5/4;background:#0a1a33;
  -webkit-mask-image:linear-gradient(0deg,transparent 0,#000 22%);mask-image:linear-gradient(0deg,transparent 0,#000 22%)}
@media(min-width:1000px){
  .fo-hero{min-height:clamp(620px,46vw,920px);justify-content:center}
  .fo-copy{max-width:57%}
  .fo-stage{position:absolute;top:0;right:0;bottom:0;width:60%;aspect-ratio:auto;
    -webkit-mask-image:linear-gradient(90deg,transparent 0,#000 34%),linear-gradient(0deg,transparent 0,#000 12%);-webkit-mask-composite:source-in;
    mask-image:linear-gradient(90deg,transparent 0,#000 34%),linear-gradient(0deg,transparent 0,#000 12%);mask-composite:intersect}
}
.fo-scene,.fo-kb,.fo-svg,.fo-canvas{position:absolute;inset:0;width:100%;height:100%}
.fo-canvas{pointer-events:none}
.fo-leak{position:absolute;inset:0;pointer-events:none;opacity:.42;
  background:radial-gradient(ellipse at 72% 24%,rgba(255,210,145,.18),transparent 42%),
  linear-gradient(115deg,transparent 36%,rgba(255,190,120,.16) 52%,transparent 68%)}
.fo-film{position:absolute;inset:0;pointer-events:none;opacity:.1;
  background:radial-gradient(ellipse at 50% 50%,transparent 40%,rgba(0,0,0,.32) 100%)}
.fo-greet{position:absolute;right:clamp(16px,2.4vw,40px);top:clamp(16px,2.4vw,40px);display:inline-flex;align-items:center;gap:10px;padding:10px 20px;border-radius:999px;
  font-family:var(--font-display),Georgia,serif;font-style:italic;font-size:clamp(18px,1.7vw,28px);
  background:rgba(6,15,33,.5);border:1px solid rgba(232,199,122,.4);backdrop-filter:none}
.fo-greet.ta{font-family:var(--font-tamil),var(--font-sans),sans-serif;font-style:normal;font-weight:700;font-size:clamp(17px,1.5vw,25px)}
.fo-greet svg{color:var(--gold)}

.fo-live{display:inline-flex;align-items:center;gap:10px;padding:8px 18px;border-radius:999px;font-size:13.5px;font-weight:600;letter-spacing:.02em;
  background:rgba(255,255,255,.06);border:1px solid rgba(232,199,122,.35);backdrop-filter:none}
.fo-live b{position:relative;width:8px;height:8px;border-radius:50%;background:var(--peach)}
.fo-live b::after{content:"";position:absolute;inset:0;border-radius:50%;background:var(--peach);animation:fo-ping 1.8s ease-out infinite}
@keyframes fo-ping{to{transform:scale(3.4);opacity:0}}

.fo-title{margin:clamp(16px,2vw,28px) 0 0;font-family:var(--font-display),Georgia,"Times New Roman",serif;font-weight:700;line-height:1;letter-spacing:-.02em;font-size:clamp(58px,8.4vw,170px)}
.fo-line{display:block;overflow:hidden;padding:.06em .14em .2em 0;margin-bottom:-.1em}
.fo-line>span{display:block;color:var(--ivory)}
.fo-line.it>span{display:inline-block;font-style:italic;font-weight:500;padding-right:.1em;
  background:linear-gradient(100deg,#f7e2ad 0%,#e8c77a 50%,#ffb48a 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.fo-fname-wrap{display:flex;align-items:baseline;gap:.45em;margin-top:clamp(2px,.6vw,10px);min-height:1.4em;font-family:var(--font-display),Georgia,serif;font-size:clamp(26px,3vw,56px)}
.fo-for{font-style:italic;color:rgba(255,246,230,.55)}
.fo-fname{font-weight:500;background:linear-gradient(100deg,var(--g1),var(--g2));-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.1em}
.fo-p{margin:clamp(14px,1.6vw,24px) 0 0;max-width:33em;font-size:clamp(15px,1.15vw,20px);line-height:1.65;color:rgba(255,246,230,.76)}
.fo-actions{display:flex;flex-wrap:wrap;align-items:center;gap:16px 26px;margin-top:clamp(20px,2.4vw,36px)}
.fo-wish{font-family:var(--font-tamil),var(--font-sans),sans-serif;font-size:15px;font-weight:500;color:rgba(255,246,230,.72)}

.fo-cta{position:relative;display:inline-flex;align-items:center;gap:12px;overflow:hidden;padding:clamp(15px,1.3vw,20px) clamp(26px,2.4vw,40px);border-radius:999px;
  color:#0a1730;font-weight:700;font-size:clamp(16px,1.2vw,19px);text-decoration:none;background:linear-gradient(120deg,#f7e2ad,#e8c77a 55%,#ffb48a);
  box-shadow:0 12px 34px -10px rgba(232,199,122,.6);transition:transform .25s,box-shadow .25s}
.fo-cta svg{transition:transform .25s}
.fo-cta:hover{transform:translateY(-2px);box-shadow:0 18px 40px -10px rgba(232,199,122,.75)}.fo-cta:hover svg{transform:translateX(5px)}
.fo-cta::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.65) 50%,transparent 65%);
  background-size:100% 100%;opacity:.22}
.fo-cta:focus-visible,.fo-timeline button:focus-visible{outline:2px solid #fff;outline-offset:3px}

.fo-timeline-wrap{display:flex;align-items:center;gap:14px;width:min(100%,560px);margin-top:clamp(26px,3vw,48px)}
.fo-timeline{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;flex:1;min-width:0}
.fo-play-toggle{display:grid;place-items:center;flex:0 0 38px;width:38px;height:38px;border:1px solid rgba(232,199,122,.35);border-radius:50%;
  color:var(--gold2);background:rgba(255,255,255,.06);cursor:pointer;transition:background .2s,color .2s,transform .2s}
.fo-play-toggle:hover{background:rgba(232,199,122,.18);color:#fff;transform:scale(1.04)}
.fo-play-toggle:focus-visible{outline:2px solid #fff;outline-offset:3px}
.fo-play-toggle:active{transform:scale(.94)}
.fo-timeline button{all:unset;cursor:pointer;display:grid;gap:10px;color:rgba(255,246,230,.5);transition:color .25s}
.fo-timeline button.on,.fo-timeline button:hover{color:#fff}
.fo-timeline .bar{position:relative;height:3px;border-radius:3px;background:rgba(255,255,255,.18);overflow:hidden}
.fo-timeline .fill,.fo-timeline .full{position:absolute;inset:0;border-radius:3px;background:linear-gradient(90deg,#f7e2ad,#e8c77a);transform-origin:left}
.fo-timeline .fill{transform:scaleX(0);animation:fo-progress 7.5s linear forwards;animation-play-state:paused}
.fo-timeline-wrap[data-running="true"] .fill{animation-play-state:running}
.fo-timeline-wrap[data-reduced="true"] .fill{transform:scaleX(1);animation:none}
@keyframes fo-progress{to{transform:scaleX(1)}}
.fo-timeline .lab{display:inline-flex;align-items:center;gap:7px;font-size:14px;font-weight:600}
.fo-timeline:focus-within{outline:none}
.fo-scene,.fo-kb{backface-visibility:hidden}
.fo-canvas{display:block;contain:strict;pointer-events:none}

/* SVG animation */
.fo-tw{animation:fo-tw 2.8s ease-in-out infinite}
@keyframes fo-tw{0%,100%{opacity:.25}50%{opacity:1}}
.fo-par{animation:fo-par 16s ease-in-out infinite alternate}
.fo-par.p1{--a:-8px}.fo-par.p2{--a:-18px;animation-duration:13s}.fo-par.p3{--a:-34px;animation-duration:11s}
@keyframes fo-par{from{transform:translateX(0)}to{transform:translateX(var(--a))}}
.fo-star,.fo-froth,.fo-bubble,.fo-spill,.fo-flame,.fo-steam,.fo-sway,.fo-smoke,.fo-beacon,.fo-zoom{transform-box:fill-box}
.fo-star{transform-origin:center;animation:fo-star 2.2s ease-in-out infinite}
@keyframes fo-star{50%{transform:scale(1.25) rotate(10deg)}}
.fo-rays{animation:fo-spin 50s linear infinite}.fo-rays.slow{animation-duration:90s}
@keyframes fo-spin{to{transform:rotate(360deg)}}
.fo-year{font-family:var(--font-display),Georgia,serif;font-weight:700}
.fo-zoom{transform-origin:center;animation:fo-zoom 3s ease-in-out infinite alternate}
@keyframes fo-zoom{to{transform:scale(1.035)}}
.fo-beacon{animation:fo-tw 1.2s ease-in-out infinite}
.fo-ripple{animation:fo-rip 6s ease-in-out infinite alternate}
@keyframes fo-rip{to{transform:translateX(26px)}}
.fo-smoke{transform-origin:center;animation:fo-smoke 4.2s ease-out infinite}
@keyframes fo-smoke{from{transform:translate(0,0) scale(.6);opacity:.55}to{transform:translate(26px,-70px) scale(2.4);opacity:0}}
.fo-sunrise{animation:fo-sunrise 2.8s cubic-bezier(.2,.8,.2,1) both}
@keyframes fo-sunrise{from{transform:translateY(150px)}}
.fo-fly{animation:fo-fly 18s linear infinite}
@keyframes fo-fly{from{transform:translate(-80px,0)}50%{transform:translate(540px,-26px)}to{transform:translate(1100px,6px)}}
.fo-draw{stroke-dasharray:1;stroke-dashoffset:1;animation:fo-draw 3.4s ease-out .4s forwards}
@keyframes fo-draw{to{stroke-dashoffset:0}}
.fo-flame{transform-origin:50% 100%;animation:fo-flame .5s ease-in-out infinite alternate}
@keyframes fo-flame{from{transform:scale(1,.82)}to{transform:scale(1.12,1.12)}}
.fo-froth{transform-origin:center;animation:fo-froth 1.4s ease-in-out infinite alternate}
@keyframes fo-froth{to{transform:scale(1.06,1.18)}}
.fo-bubble{transform-origin:center;animation:fo-bub 1.6s ease-in-out infinite}
@keyframes fo-bub{0%,100%{transform:translateY(0) scale(.8)}50%{transform:translateY(-10px) scale(1.15)}}
.fo-spill{transform-origin:50% 0;animation:fo-spill 1.8s ease-in-out infinite alternate}
@keyframes fo-spill{from{transform:scaleY(.55)}to{transform:scaleY(1.15)}}
.fo-steam{transform-origin:center;animation:fo-steam 4s ease-out infinite}
@keyframes fo-steam{from{transform:translateY(0) scale(.8);opacity:.8}to{transform:translateY(-260px) scale(2.3);opacity:0}}
.fo-sway{transform-origin:50% 100%;animation:fo-sway 4.5s ease-in-out infinite alternate}
@keyframes fo-sway{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}

/* Offers */
.fo-offers{position:relative;padding:0 var(--pad) var(--pad)}
.fo-panels{display:grid;grid-template-columns:1fr;gap:clamp(16px,2vw,30px)}
@media(min-width:900px){.fo-panels{grid-template-columns:1fr 1fr}}
.fo-panel{position:relative;isolation:isolate;overflow:hidden;padding:clamp(20px,2.4vw,40px);border-radius:clamp(20px,2vw,32px);
  background:linear-gradient(160deg,rgba(255,255,255,.085),rgba(255,255,255,.025));border:1px solid rgba(232,199,122,.22);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 18px 48px -34px rgba(0,0,0,.7);
  transition:border-color .35s ease,background .35s ease,box-shadow .35s ease,transform .35s ease}
.fo-panel::before{content:"";position:absolute;z-index:-1;inset:-1px;pointer-events:none;opacity:.0;
  background:radial-gradient(500px 220px at 0% 0%,rgba(232,199,122,.15),transparent 70%);
  transition:opacity .45s ease}
.fo-panel:hover{border-color:rgba(232,199,122,.42);background:linear-gradient(160deg,rgba(255,255,255,.105),rgba(255,255,255,.035));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 24px 60px -34px rgba(0,0,0,.8);transform:translateY(-3px)}
.fo-panel:hover::before{opacity:1}
.fo-panel header{padding-bottom:clamp(14px,1.6vw,24px);margin-bottom:6px;border-bottom:1px solid rgba(232,199,122,.25)}
.fo-panel .kick{display:block;font-size:13.5px;font-weight:600;letter-spacing:.03em;color:var(--gold)}
.fo-panel h3{margin:6px 0 0;font-family:var(--font-display),Georgia,serif;font-weight:700;font-size:clamp(28px,2.6vw,46px);line-height:1.1;letter-spacing:-.01em}
.fo-panel ul{list-style:none;margin:0;padding:0}
.fo-panel li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:16px;align-items:center;padding:clamp(14px,1.4vw,22px) 0;border-bottom:1px solid rgba(255,255,255,.08);transition:transform .22s ease}
.fo-panel li:last-child{border-bottom:0;padding-bottom:0}
.fo-ico{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;color:var(--gold2);background:rgba(232,199,122,.1);border:1px solid rgba(232,199,122,.45);
  box-shadow:0 0 0 0 rgba(232,199,122,0);transition:background .35s,color .35s,transform .35s,box-shadow .35s}
.fo-panel li b{display:block;font-size:clamp(16px,1.2vw,19px);font-weight:700;line-height:1.3}
.fo-panel li span{display:block;margin-top:4px;font-size:clamp(14px,1vw,16px);line-height:1.5;color:rgba(255,246,230,.68)}
.fo-tag{font-style:normal;white-space:nowrap;padding:6px 14px;border-radius:999px;font-size:12.5px;font-weight:700;color:#0a1730;background:linear-gradient(120deg,#f7e2ad,#e8c77a)}
.fo-note{margin:clamp(18px,2vw,30px) 0 0;text-align:center;font-size:14px;color:rgba(255,246,230,.55)}

@media(max-width:560px){
  .fo-panel li{grid-template-columns:auto minmax(0,1fr);gap:12px}
  .fo-tag{grid-column:2;justify-self:start}
  .fo-timeline-wrap{gap:8px}
  .fo-timeline{gap:8px}
  .fo-timeline .lab{font-size:11.5px;gap:5px}
  .fo-play-toggle{flex-basis:34px;width:34px;height:34px}
}
@media(hover:hover){
  .fo-panel li:hover{transform:translateX(5px)}
  .fo-panel li:hover .fo-ico{transform:translateY(-2px) scale(1.06);background:rgba(232,199,122,.2);box-shadow:0 0 24px rgba(232,199,122,.16)}
  }
@media(prefers-reduced-motion:reduce){
  .fo *{animation:none!important;transition:none!important;scroll-behavior:auto!important}
  .fo-draw{stroke-dashoffset:0}
}
`;