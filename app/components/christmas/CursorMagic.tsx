"use client";
import { useEffect, useRef } from "react";
import styles from "./christmas-effects.module.css";

const COLORS = ["#ffd36a", "#ff4d5e", "#3ddc84", "#4fc3ff", "#ff7ad9"];
type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number };
const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];

/* A neon string of fairy lights follows the pointer; click or tap for a star burst. */
export default function CursorMagic() {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const glows = COLORS.map((color) => { // drawn once, reused every frame
            const c = document.createElement("canvas");
            c.width = c.height = 48;
            const g = c.getContext("2d")!;
            const fill = g.createRadialGradient(24, 24, 0, 24, 24, 24);
            fill.addColorStop(0, "#fff"); fill.addColorStop(0.2, color); fill.addColorStop(0.45, color + "66"); fill.addColorStop(1, color + "00");
            g.fillStyle = fill; g.fillRect(0, 0, 48, 48);
            return c;
        });
        const chain = Array.from({ length: 18 }, () => ({ x: -100, y: -100 }));
        let sparks: Spark[] = [], rings: { x: number; y: number; r: number }[] = [];
        let frame = 0, mx = -100, my = -100, show = 0, idle = 0;

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = window.innerWidth * dpr; canvas.height = window.innerHeight * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        const add = (x: number, y: number, vx: number, vy: number) => {
            if (sparks.length < 160) sparks.push({ x, y, vx, vy, life: 1, color: pick(), size: 4 + Math.random() * 6 });
        };
        const move = (e: PointerEvent) => {
            if (mx < 0) chain.forEach((n) => { n.x = e.clientX; n.y = e.clientY; });
            mx = e.clientX; my = e.clientY; idle = 0;
            add(mx, my, Math.random() * 2 - 1, Math.random() * 1.5);
        };
        const down = (e: PointerEvent) => {
            move(e);
            rings.push({ x: mx, y: my, r: 8 });
            for (let i = 0; i < 28; i++) {
                const a = (i / 28) * 6.283, v = 2 + Math.random() * 5;
                add(mx, my, Math.cos(a) * v, Math.sin(a) * v);
            }
        };
        const tick = (now: number) => {
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
            show = Math.max(0, Math.min(1, show + (++idle < 90 ? 0.1 : -0.03)));

            if (show > 0) {
                let px = mx, py = my;
                chain.forEach((n, i) => {
                    n.x += (px - n.x) * 0.42;
                    n.y += (py + (i ? 5 : 0) - n.y) * 0.42;
                    px = n.x; py = n.y;
                });
                ctx.globalAlpha = show * 0.8;
                ctx.strokeStyle = "#c9a45c";
                ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.moveTo(mx, my);
                chain.forEach((n) => ctx.lineTo(n.x, n.y));
                ctx.stroke();
                ctx.globalAlpha = show;
                chain.forEach((n, i) => {
                    if (i % 2) return;
                    const size = 30 - i + Math.sin(now / 140 + i) * 5;
                    const colour = (i / 2 + Math.floor(now / 250)) % COLORS.length;
                    ctx.drawImage(glows[colour], n.x - size / 2, n.y - size / 2, size, size);
                });
            }

            sparks = sparks.filter((s) => s.life > 0);
            for (const s of sparks) {
                s.x += s.vx; s.y += s.vy; s.vx *= 0.96; s.vy = s.vy * 0.96 + 0.05; s.life -= 0.02;
                const r = s.size * Math.max(s.life, 0);
                ctx.globalAlpha = Math.max(s.life, 0);
                ctx.fillStyle = s.color;
                ctx.beginPath();
                ctx.moveTo(s.x, s.y - r);
                ctx.quadraticCurveTo(s.x, s.y, s.x + r, s.y);
                ctx.quadraticCurveTo(s.x, s.y, s.x, s.y + r);
                ctx.quadraticCurveTo(s.x, s.y, s.x - r, s.y);
                ctx.quadraticCurveTo(s.x, s.y, s.x, s.y - r);
                ctx.fill();
            }
            rings = rings.filter((o) => o.r < 80);
            for (const o of rings) {
                o.r += 4;
                ctx.globalAlpha = 1 - o.r / 80;
                ctx.strokeStyle = "#ffd36a"; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 6.29); ctx.stroke();
            }
            ctx.globalAlpha = 1;
            frame = requestAnimationFrame(tick);
        };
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
