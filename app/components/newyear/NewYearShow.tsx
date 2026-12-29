"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiVolume2, FiVolumeX } from "react-icons/fi";
import { createShow } from "./show";
import styles from "./newyear.module.css";

export default function NewYearShow() {
    const [mounted, setMounted] = useState(false);
    const [muted, setMuted] = useState(false);
    const canvas = useRef<HTMLCanvasElement>(null);
    const dim = useRef<HTMLDivElement>(null);
    const show = useRef<ReturnType<typeof createShow> | null>(null);

    useEffect(() => setMounted(true), []);
    useEffect(() => {
        if (!mounted || !canvas.current || !dim.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        show.current = createShow(canvas.current, dim.current);
        return () => { show.current?.stop(); show.current = null; };
    }, [mounted]);

    if (!mounted) return null;
    return createPortal(
        <>
            <div ref={dim} className={styles.dim} aria-hidden="true" />
            <canvas ref={canvas} className={styles.sky} aria-hidden="true" />
            <button type="button" className={styles.sound} aria-label={muted ? "Sound on" : "Sound off"}
                onClick={() => { show.current?.mute(!muted); setMuted(!muted); }}>
                {muted ? <FiVolumeX /> : <FiVolume2 />}
            </button>
        </>,
        document.body,
    );
}
