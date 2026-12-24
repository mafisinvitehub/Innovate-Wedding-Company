"use client";
import { useEffect, useRef } from "react";
import styles from "./christmas-effects.module.css";

const STEP = 5;
type Surface = { left: number; right: number; base: number; pile: Float32Array; cap: (i: number) => number };
type Bit = { x: number; y: number; vx: number; vy: number; r: number };
type Ball = Bit & { spin: number; life: number };
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export default function SnowPile() {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const known = new WeakMap<Element, boolean>();
        const piles = new WeakMap<Element, Float32Array>();
        let items: Element[] = [], live: Surface[] = [], drifts: Surface[] = [];
        let bits: Bit[] = [], balls: Ball[] = [];
        let w = 0, h = 0, frame = 0, last = 0, scanned = -1e4, scrolled = window.scrollY;

        /* Cards, buttons, images and the footer are detected by how they look. */
        const collects = (el: Element) => {
            if (el.matches("[data-snow-surface],[data-music],[data-gift],footer,img,button,iframe")) return true;
            const s = getComputedStyle(el);
            const painted = s.backgroundColor !== "rgba(0, 0, 0, 0)" || s.boxShadow !== "none" || parseFloat(s.borderTopWidth) > 0;
            return parseFloat(s.borderTopLeftRadius) >= 6 && (painted || s.overflow === "hidden");
        };
        const scan = () => {
            const found = document.querySelectorAll("[data-snow-surface],[data-music],[data-gift],footer,main *,iframe[title*='chat' i]");
            items = Array.from(found).filter((el) => {
                let ok = known.get(el);
                const b = el.getBoundingClientRect();
                if (b.width < 40 || b.height < 28) return false;
                if (ok === undefined) known.set(el, (ok = collects(el)));
                return ok;
            });
        };

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth; h = window.innerHeight;
            canvas.width = w * dpr; canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            /* Big drifts in both bottom corners */
            const wide = Math.min(w * 0.42, 460), tall = w < 640 ? 85 : 150;
            drifts = [false, true].map((right) => {
                const cols = Math.ceil(wide / STEP) + 1;
                const cap = (i: number) => {
                    const t = right ? 1 - i / (cols - 1) : i / (cols - 1); // 0 at the screen edge
                    return tall * Math.pow(1 - t, 1.4) * (0.85 + 0.15 * Math.sin(t * 17));
                };
                const pile = new Float32Array(cols);
                pile.forEach((_, i) => (pile[i] = cap(i)));
                return { left: right ? w - wide : 0, right: right ? w : wide, base: h, pile, cap };
            });
        };

        const throwBall = (x: number, y: number, vx: number, r: number) => {
            if (balls.length < 30) balls.push({ x, y: y - r, vx, vy: rand(-380, -180), r, spin: 0, life: rand(3, 5) });
        };
        const burst = (x: number, y: number, n: number) => {
            for (let i = 0; i < n && bits.length < 260; i++)
                bits.push({ x, y, vx: rand(-130, 130), vy: rand(-170, 40), r: rand(1, 3) });
        };

        /* Scoop snow near the pointer and turn it into flying snowballs */
        const sweep = (px: number, py: number, vx: number, radius: number) => {
            for (const s of live) {
                if (px < s.left - radius || px > s.right + radius) continue;
                let taken = 0;
                s.pile.forEach((v, i) => {
                    const x = s.left + i * STEP;
                    if (v < 3 || Math.abs(x - px) > radius || py < s.base - v - radius || py > s.base + 8) return;
                    taken += v; s.pile[i] = 1;
                });
                if (taken < 12) continue;
                const push = vx ? vx * 14 : rand(-220, 220);
                throwBall(px, s.base - 6, push, Math.min(16, 4 + Math.sqrt(taken) / 2));
                if (taken > 150) throwBall(px + rand(-12, 12), s.base - 6, -push * 0.6 + rand(-80, 80), rand(5, 9));
                burst(px, s.base - 8, 6);
            }
        };

        const drawSurface = (s: Surface) => {
            for (const [dy, color] of [[2.5, "#b7c9e6"], [0, "#f8fbff"]] as const) {
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.moveTo(s.left, s.base + 3);
                s.pile.forEach((v, i) => ctx.lineTo(Math.min(s.right, s.left + i * STEP), s.base - v + dy));
                ctx.lineTo(s.right, s.base + 3);
                ctx.fill();
            }
        };
        const grow = (s: Surface, dt: number) => {
            const cols = s.pile.length;
            for (let n = Math.ceil(cols / 8); n > 0; n--) {
                const i = Math.floor(rand(0, cols));
                for (let j = Math.max(0, i - 2); j <= Math.min(cols - 1, i + 2); j++)
                    s.pile[j] = Math.min(s.cap(j), s.pile[j] + dt * (30 - Math.abs(j - i) * 9));
            }
        };

        const tick = (now: number) => {
            const dt = last ? Math.min((now - last) / 1000, 0.033) : 0;
            last = now;
            if (now - scanned > 2000) { scanned = now; scan(); }
            const moved = Math.abs(window.scrollY - scrolled);
            scrolled = window.scrollY;
            ctx.clearRect(0, 0, w, h);

            live = [];
            const tops: { x: number; y: number }[] = [];
            for (const el of items) {
                if (live.length >= 45) break;
                const b = el.getBoundingClientRect();
                if (b.width < 40 || b.top < 70 || b.top > h) continue;
                if (tops.some((t) => Math.abs(t.y - b.top) < 6 && Math.abs(t.x - b.left) < 24)) continue;
                tops.push({ x: b.left, y: b.top });
                const cols = Math.floor(b.width / STEP) + 1;
                let pile = piles.get(el);
                if (!pile || pile.length !== cols) piles.set(el, (pile = new Float32Array(cols)));
                const max = Math.max(9, Math.min(20, b.width / 9));
                const cap = (i: number) => max * Math.min(1, (Math.min(i, cols - 1 - i) + 1) / 4) * (0.8 + 0.2 * Math.sin(i * 0.6) * Math.sin(i * 0.23));
                live.push({ left: b.left, right: b.right, base: b.top + 2, pile, cap });
            }
            live.push(...drifts);
            for (const s of live) {
                grow(s, dt);
                if (moved > 60 && Math.random() < 0.12) sweep(rand(s.left, s.right), s.base - 4, 0, 25);
                drawSurface(s);
            }

            balls = balls.filter((p) => {
                const prev = p.y + p.r;
                p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
                p.spin += (p.vx / p.r) * dt;
                if (p.x < p.r || p.x > w - p.r) { p.vx *= -0.8; p.x = Math.max(p.r, Math.min(w - p.r, p.x)); }
                const ground = live.find((s) => p.x > s.left && p.x < s.right && s.base < h && prev <= s.base + 1 && p.y + p.r >= s.base);
                const floor = ground ? ground.base : h;
                if (p.vy > 0 && p.y + p.r >= floor) {
                    if (p.vy > 650) p.life -= 1.5;
                    p.y = floor - p.r; p.vy *= -0.45; p.vx *= 0.97;
                    if (Math.abs(p.vx) > 40) p.r = Math.min(20, p.r + dt * 6); // grows as it rolls
                }
                if (p.life <= 0) { burst(p.x, p.y, 10); return false; }
                ctx.fillStyle = "#b7c9e6";
                ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill();
                ctx.fillStyle = "#f8fbff";
                ctx.beginPath(); ctx.arc(p.x - p.r * 0.15, p.y - p.r * 0.18, p.r * 0.82, 0, 6.29); ctx.fill();
                ctx.fillStyle = "#c9d8ef"; // dimples make the roll visible
                for (let k = 0; k < 3; k++) {
                    const a = p.spin + k * 2.1;
                    ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * p.r * 0.55, p.y + Math.sin(a) * p.r * 0.55, p.r * 0.14, 0, 6.29); ctx.fill();
                }
                return true;
            });

            ctx.fillStyle = "#f8fbff";
            bits = bits.filter((p) => p.y < h + 10);
            for (const p of bits) {
                p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
                ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill();
            }
            frame = requestAnimationFrame(tick);
        };

        const move = (e: PointerEvent) => sweep(e.clientX, e.clientY, e.movementX || 0, 24);
        const down = (e: PointerEvent) => sweep(e.clientX, e.clientY, 0, 50);
        resize();
        frame = requestAnimationFrame(tick);
        window.addEventListener("resize", resize);
        window.addEventListener("pointermove", move, { passive: true });
        window.addEventListener("pointerdown", down, { passive: true });
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("resize", resize);
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerdown", down);
        };
    }, []);

    return <canvas ref={ref} className={styles.snow} aria-hidden="true" />;
}
