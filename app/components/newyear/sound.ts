/* Synthesised cracker sounds. Real recordings override them: public/newyear/sounds/launch.mp3, burst.mp3 */
export function createSound() {
    let ac: AudioContext | null = null, muted = false;
    const files: Record<string, AudioBuffer> = {};
    const unlock = () => {
        if (!ac) {
            ac = new AudioContext();
            for (const n of ["launch", "burst"])
                fetch(`/newyear/sounds/${n}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
                    .then((b) => ac!.decodeAudioData(b)).then((b) => { files[n] = b; }).catch(() => {});
        }
        if (!muted) ac.resume();
    };
    const noise = (at: number, len: number, type: BiquadFilterType, from: number, to: number, vol: number, rise = 0.005) => {
        const a = ac!, buf = a.createBuffer(1, Math.ceil(a.sampleRate * len), a.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + at;
        s.buffer = buf; f.type = type;
        f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len);
        g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.001, t + len);
        s.connect(f).connect(g).connect(a.destination); s.start(t);
    };
    const play = (kind: "launch" | "burst" | "pop" | "hiss") => {
        if (!ac || ac.state !== "running") return;
        if (files[kind]) { const s = ac.createBufferSource(); s.buffer = files[kind]; s.connect(ac.destination); s.start(); return; }
        if (kind === "launch") noise(0, 1, "bandpass", 500, 3500, 0.18, 0.5);           // sweeee
        if (kind === "burst") {
            noise(0, 1.4, "lowpass", 900, 60, 0.9);                                      // boom
            for (let i = 0; i < 28; i++) noise(0.25 + Math.random() * 0.9, 0.035, "highpass", 2500, 5000, 0.12); // crackle
        }
        if (kind === "pop") noise(0, 0.18, "lowpass", 4000, 200, 0.6);
        if (kind === "hiss") noise(0, 2.5, "highpass", 3000, 6000, 0.08, 0.3);
    };
    const mute = (m: boolean) => { muted = m; if (m) ac?.suspend(); else unlock(); };
    return { unlock, play, mute, close: () => { ac?.close(); ac = null; } };
}
