import { createSound } from "./sound";

const PALETTE = ["#ffc55a", "#ff4b3e", "#4dff9a", "#5aa8ff", "#e9f1ff", "#ff6ad5"];
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = () => PALETTE[Math.floor(Math.random() * PALETTE.length)];
type Spark = { x: number; y: number; vx: number; vy: number; life: number; fade: number; g: number; color: string; w: number; tx?: number; ty?: number };
type Rocket = { x: number; y: number; vx: number; vy: number; top: number; text?: boolean };
type Prop = { kind: number; x: number; y: number; age: number; lit: number; near: number };

export function createShow(canvas: HTMLCanvasElement, dim: HTMLElement) {
    const ctx = canvas.getContext("2d")!, sound = createSound();
    let puffs: { x: number; y: number; r: number; a: number }[] = [], order = 0, wishNo = 0;
    let sparks: Spark[] = [], rockets: Rocket[] = [], props: Prop[] = [], flashes: { x: number; y: number; a: number; color: string }[] = [];
    let w = 0, h = 0, frame = 0, last = 0, nextRocket = 0.3, nextText = 4, nextProp = 6, dark = 0, textTime = 0;
    let mx = -99, my = -99, holding = false;

    const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        w = window.innerWidth; h = window.innerHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const add = (x: number, y: number, vx: number, vy: number, color: string, fade = 0.8, g = 120, width = 2) => {
        if (sparks.length < 2200) sparks.push({ x, y, vx, vy, color, fade, g, w: width, life: 1 });
    };
    const smoke = (x: number, y: number, n: number) => {
        for (let i = 0; i < n && puffs.length < 90; i++) puffs.push({ x: x + rand(-25, 25), y: y + rand(-20, 20), r: rand(8, 20), a: rand(0.08, 0.16) });
    };
    /* shell styles: 0 peony, 1 golden willow, 2 ring, 3 crackling */
    const explode = (x: number, y: number, n = 130, power = 300, style = Math.floor(rand(0, 4))) => {
        const color = style === 1 ? "#ffbe55" : pick(), inner = pick(), tilt = rand(0.35, 1);
        for (let i = 0; i < n; i++) {
            const a = style === 2 ? (i / n) * 6.283 : rand(0, 6.283);
            const v = style === 2 ? power * 0.8 : power * Math.sqrt(rand(0.15, 1)), core = style === 0 && i % 4 === 0;
            add(x, y, Math.cos(a) * v * (core ? 0.45 : 1), Math.sin(a) * v * (core ? 0.45 : 1) * (style === 2 ? tilt : 1),
                core ? inner : color, style === 1 ? rand(0.35, 0.5) : rand(0.55, 0.85), style === 1 ? 140 : 90, style === 1 ? 1.4 : 2.2);
        }
        if (style === 3) for (let i = 0; i < 70; i++) add(x + rand(-90, 90), y + rand(-90, 90), 0, 0, "#fff6d8", rand(0.9, 2), 30, 2.5);
        flashes.push({ x, y, a: 1, color });
        smoke(x, y, 6);
        sound.play("burst");
    };
    const launch = (x = rand(w * 0.12, w * 0.88), text = false) => {
        const top = text ? h * 0.34 : rand(h * 0.12, h * 0.45);
        rockets.push({ x, y: h, vx: rand(-25, 25), vy: -Math.sqrt(2 * 420 * (h - top)), top, text });
        sound.play("launch");
    };
    /* The big shell: stars travel from the burst into the words, glitter, then drop. */
    const writeText = (x: number, y: number) => {
        const off = document.createElement("canvas");
        off.width = w; off.height = h;
        const o = off.getContext("2d", { willReadFrequently: true })!;
        const font = (s: number) => `700 ${s}px Georgia, "Times New Roman", serif`;
        const wishes = [["HAPPY", "NEW YEAR 2027"], ["WELCOME", "2027"], ["NEW BEGINNINGS", "BEAUTIFUL MEMORIES"], ["இனிய புத்தாண்டு", "வாழ்த்துகள்"]];
        const [first, second] = wishes[wishNo++ % wishes.length];
        o.font = font(100);
        const size = Math.min(110, (w * 90 * 1) / Math.max(o.measureText(first).width, o.measureText(second).width));
        o.font = font(size); o.textAlign = "center";
        o.fillText(first, w / 2, h * 0.3); o.fillText(second, w / 2, h * 0.3 + size * 1.35);
        const data = o.getImageData(0, 0, w, h).data, step = Math.max(3, Math.round(size / 22));
        for (let py = 0; py < h; py += step)
            for (let px = 0; px < w; px += step)
                if (data[(py * w + px) * 4 + 3] > 128)
                    sparks.push({ x, y, vx: 0, vy: 0, tx: px, ty: py, life: 4.5, fade: 1, g: 90, w: step * 0.7, color: Math.random() < 0.15 ? "#fff6d8" : "#ffc247" });
        textTime = 4.5;
        explode(x, y, 160, 420);
    };
    const ignite = (p: Prop) => {
        if (p.lit >= 0) return;
        p.lit = 0; p.age = 0;
        sound.play("hiss");
    };

    const drawProp = (p: Prop, dt: number) => {
        ctx.save(); ctx.translate(p.x, p.y);
        if (p.kind === 0) { // flower pot
            const g = ctx.createLinearGradient(-22, 0, 22, 0);
            g.addColorStop(0, "#5b1d10"); g.addColorStop(0.45, "#c8612f"); g.addColorStop(1, "#4a150b");
            ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-6, -38); ctx.lineTo(6, -38); ctx.lineTo(24, 8); ctx.quadraticCurveTo(0, 18, -24, 8); ctx.fill();
            ctx.fillStyle = "#e3b04b"; ctx.fillRect(-15, -14, 30, 5);
        } else if (p.kind === 1) { // saravedi: a string of red crackers
            ctx.strokeStyle = "#d9c9a0"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-70, -12); ctx.lineTo(70, -12); ctx.stroke();
            for (let i = p.lit < 0 ? 0 : Math.floor(p.lit * 7); i < 14; i++) {
                ctx.save(); ctx.translate(-65 + i * 10, -12); ctx.rotate(i % 2 ? 0.45 : -0.45);
                ctx.fillStyle = "#b51218"; ctx.fillRect(-4, i % 2 ? 0 : -20, 8, 20);
                ctx.fillStyle = "#f0c35c"; ctx.fillRect(-4, i % 2 ? 14 : -18, 8, 4); ctx.restore();
            }
        } else if (p.kind === 3) { // atom bomb
            if (p.lit < 1.2) {
                ctx.fillStyle = "#1f6b3a"; ctx.fillRect(-18, -8, 36, 32);
                ctx.strokeStyle = "#d9c08a"; ctx.lineWidth = 2;
                for (let i = -12; i <= 12; i += 8) { ctx.beginPath(); ctx.moveTo(i, -8); ctx.lineTo(i, 24); ctx.moveTo(-18, i + 8); ctx.lineTo(18, i + 8); ctx.stroke(); }
                ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(8, -14, 0, -18); ctx.stroke();
            }
        } else if (p.kind === 4) { // sky shot
            const g = ctx.createLinearGradient(-14, 0, 14, 0);
            g.addColorStop(0, "#2a1650"); g.addColorStop(0.5, "#8b5cd6"); g.addColorStop(1, "#2a1650");
            ctx.fillStyle = g; ctx.fillRect(-14, -26, 28, 50);
            ctx.fillStyle = "#e3b04b"; ctx.fillRect(-14, -8, 28, 6);
        } else { // ground chakkaram
            ctx.rotate(p.lit > 0 ? p.lit * 18 : 0); ctx.lineWidth = 4;
            ctx.strokeStyle = "#c98a3d"; ctx.beginPath();
            for (let a = 0; a < 20; a += 0.3) ctx.lineTo(Math.cos(a) * a * 1.3, Math.sin(a) * a * 1.3);
            ctx.stroke();
        }
        ctx.restore();
        if (p.lit < 0) { // glowing fuse hint
            ctx.fillStyle = "#ffb13b";
            ctx.beginPath(); ctx.arc(p.x, p.y - (p.kind === 0 ? 42 : 16), 3 + Math.sin(p.age * 7) * 1.5, 0, 6.283); ctx.fill();
            ctx.font = "600 12px system-ui"; ctx.textAlign = "center"; ctx.fillStyle = "#ffd98a";
            ctx.strokeStyle = "#000"; ctx.lineWidth = 3; ctx.strokeText("Light me", p.x, p.y + 36); ctx.fillText("Light me", p.x, p.y + 36);
            return;
        }
        const before = p.lit; p.lit += dt;
        if (p.kind === 0) for (let i = 0; i < 6; i++) add(p.x, p.y - 38, rand(-80, 80), -rand(220, 460), i % 3 ? "#ffc55a" : "#fff6d8", rand(0.7, 1.2), 420, 1.6);
        if (p.kind === 1 && Math.floor(p.lit * 7) > Math.floor(before * 7) && p.lit < 2) {
            const x = p.x - 65 + Math.floor(before * 7) * 10;
            for (let i = 0; i < 25; i++) add(x, p.y - 12, rand(-200, 200), rand(-240, 80), i % 2 ? "#ffc55a" : "#ff4b3e", 2.2, 300);
            flashes.push({ x, y: p.y - 12, a: 0.6, color: "#ffc55a" }); sound.play("pop");
            smoke(x, p.y - 12, 3);
            for (let i = 0; i < 6; i++) add(x, p.y - 12, rand(-150, 150), -rand(60, 260), "#c7151c", 0.9, 450, 4);
        }
        if (p.kind === 3 && before < 1.2) {
            if (p.lit < 1.2) add(p.x, p.y - 18, rand(-70, 70), -rand(20, 120), "#ffd27a", 4, 200, 1.4);
            else {
                explode(p.x, p.y, 220, 520, 0);
                for (let i = 0; i < 90; i++) add(p.x, p.y, rand(-380, 380), -rand(40, 480), i % 2 ? "#d8c7a0" : "#b51218", 0.7, 500, 4);
                smoke(p.x, p.y, 25);
            }
        }
        if (p.kind === 4 && p.lit < 3 && Math.floor(p.lit * 1.6) > Math.floor(before * 1.6)) { launch(p.x); smoke(p.x, p.y - 28, 4); }
        if (p.kind === 2) for (let i = 0; i < 8; i++) {
            const a = p.lit * 18 + (i % 2) * Math.PI + rand(-0.2, 0.2);
            add(p.x + Math.cos(a) * 22, p.y + Math.sin(a) * 22, -Math.sin(a) * rand(150, 320), Math.cos(a) * rand(150, 320), i % 3 ? "#ffc55a" : "#4dff9a", 1.8, 60, 1.6);
        }
    };

    const tick = (now: number) => {
        const t = now / 1000, dt = last ? Math.min(t - last, 0.033) : 0;
        last = t; nextRocket -= dt; nextText -= dt; nextProp -= dt; textTime -= dt;
        if (nextText <= 0) { nextText = 20; launch(w / 2, true); }
        else if (nextRocket <= 0 && textTime <= 0) { nextRocket = rand(3.5, 6); launch(); }
        if (props.length) nextProp = Math.max(nextProp, 8); // gap starts after the last one is gone
        else if (nextProp <= 0) {
            props.push({ kind: order++ % 5, x: rand(90, w - 90), y: h - rand(60, 130), age: 0, lit: -1, near: 0 });
        }
        /* fade old pixels so every spark leaves a tail */
        ctx.globalCompositeOperation = "destination-out";
        ctx.globalAlpha = 1; ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = "round";

        rockets = rockets.filter((r) => {
            const px = r.x, py = r.y;
            r.vy += 420 * dt; r.x += r.vx * dt; r.y += r.vy * dt;
            ctx.strokeStyle = "#ffe2a8"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(r.x, r.y); ctx.stroke();
            add(r.x, r.y, rand(-25, 25), rand(30, 110), "#ff9d2e", 2.4, 60, 1.5);
            if (r.y > r.top && r.vy < 0) return true;
            if (r.text) writeText(r.x, r.y); else explode(r.x, r.y);
            return false;
        });

        sparks = sparks.filter((s) => {
            const px = s.x, py = s.y;
            s.life -= s.fade * dt;
            if (s.tx !== undefined && s.life > 1) {
                const k = Math.min(1, dt * 4.5);
                s.x += (s.tx - s.x) * k; s.y += (s.ty! - s.y) * k;
            } else {
                if (s.tx !== undefined) { s.tx = undefined; s.vx = rand(-30, 30); s.vy = rand(-20, 30); }
                s.vx *= 0.975; s.vy = s.vy * 0.975 + s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt;
            }
            if (s.life <= 0) return false;
            ctx.globalAlpha = Math.min(1, s.life * 1.4) * (s.tx !== undefined ? rand(0.55, 1) : s.life < 0.35 ? rand(0, 1) : 1);
            ctx.strokeStyle = s.color; ctx.lineWidth = s.w;
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(s.x + 0.1, s.y + 0.1); ctx.stroke();
            return true;
        });

        flashes = flashes.filter((f) => {
            const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 150);
            g.addColorStop(0, f.color); g.addColorStop(1, "transparent");
            ctx.globalAlpha = f.a * 0.35; ctx.fillStyle = g; ctx.fillRect(f.x - 150, f.y - 150, 300, 300);
            f.a -= dt * 3.5;
            return f.a > 0;
        });

        ctx.globalCompositeOperation = "source-over";
        puffs = puffs.filter((m) => {
            m.r += 18 * dt; m.y -= 14 * dt; m.a -= 0.04 * dt;
            ctx.globalAlpha = Math.max(m.a, 0) * 0.5; ctx.fillStyle = "#b9b6c4";
            ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 6.283); ctx.fill();
            return m.a > 0;
        });
        ctx.globalAlpha = 1;
        props = props.filter((p) => {
            p.age += dt;
            if (p.lit < 0) { // holding the incense tip near the fuse lights it
                p.near = Math.hypot(mx - p.x, my - (p.y - 25)) < 36 ? p.near + dt : 0;
                if (p.near > 0.25) ignite(p);
            }
            drawProp(p, dt);
            return p.lit < 0 ? p.age < 12 : p.lit < [3.5, 3.6, 3.5, 2, 4][p.kind];
        });

        if (mx >= 0) { // incense stick: glowing tip at the pointer
            ctx.lineWidth = 3; ctx.strokeStyle = "#8a5a32"; ctx.beginPath(); ctx.moveTo(mx + 4, my + 6); ctx.lineTo(mx + 30, my + 52); ctx.stroke();
            ctx.strokeStyle = "#c9302c"; ctx.beginPath(); ctx.moveTo(mx + 30, my + 52); ctx.lineTo(mx + 42, my + 72); ctx.stroke();
            ctx.fillStyle = "#ff6a1f"; ctx.shadowColor = "#ff8a1f"; ctx.shadowBlur = 14;
            ctx.beginPath(); ctx.arc(mx + 3, my + 4, 3.5 + rand(0, 1), 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
            if (Math.random() < 0.5) add(mx + 3, my, rand(-8, 8), -rand(25, 55), "rgba(200,200,215,.35)", 0.9, -10, 3);
            if (holding) for (let i = 0; i < 12; i++) add(mx, my, rand(-240, 240), rand(-240, 200), i % 3 ? "#ffd27a" : "#fff", rand(2.2, 4), 200, 1.3);
        }
        /* night falls while the words are in the sky */
        dark += ((textTime > 0 ? 0.7 : rockets.length || flashes.length ? 0.3 : 0.12) - dark) * Math.min(1, dt * 3);
        dim.style.opacity = String(dark);
        frame = requestAnimationFrame(tick);
    };

    const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };
    const down = (e: PointerEvent) => {
        move(e); holding = true; sound.unlock();
        if ((e.target as Element).closest("a,button,input,textarea,select")) return;
        const p = props.find((q) => Math.hypot(e.clientX - q.x, e.clientY - (q.y - 12)) < 75);
        if (p) ignite(p); else explode(mx, my, 45, 170);
    };
    const up = (e: PointerEvent) => { holding = false; if (e.pointerType === "touch") mx = my = -99; };
    const events = [["pointermove", move], ["pointerdown", down], ["pointerup", up], ["pointercancel", up]] as const;
    events.forEach(([n, f]) => window.addEventListener(n, f, { passive: true }));
    window.addEventListener("resize", resize);
    resize();
    frame = requestAnimationFrame(tick);
    return {
        mute: sound.mute,
        stop: () => {
            cancelAnimationFrame(frame); sound.close();
            events.forEach(([n, f]) => window.removeEventListener(n, f));
            window.removeEventListener("resize", resize);
        },
    };
}
