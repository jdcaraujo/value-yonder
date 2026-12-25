"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DrumLoop, RUDIMENTS, type Hand } from "@/lib/drum";

const KEYS: Record<string, Hand> = { f: "L", j: "R" };

type Mark = "hit" | "miss";
interface Result { hits: number; of: number; offsetMs: number | null }

/** Drum Coach's rudiments in a tile: listen, or play along on two pads. */
export function DrumPads() {
  const loop = useRef<DrumLoop | null>(null);
  const [rudiment, setRudiment] = useState(RUDIMENTS[2]);
  const [bpm, setBpm] = useState(60);
  const [playing, setPlaying] = useState(false);
  /** Step now sounding: negative in the count-in, null when stopped */
  const [at, setAt] = useState<number | null>(null);
  const [marks, setMarks] = useState<Record<number, Mark>>({});
  const [down, setDown] = useState<Hand | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  /** This pass's strokes, by step number */
  const strokes = useRef(new Map<number, { mark: Mark; offset: number }>());

  const engine = () => (loop.current ??= new DrumLoop());

  const stop = useCallback(() => {
    loop.current?.halt();
    setPlaying(false);
    setAt(null);
    setMarks({});
  }, []);

  async function play(next = rudiment) {
    strokes.current.clear();
    setMarks({});
    setResult(null);
    setPlaying(true);
    await engine().start(next, bpm);
  }

  // Playhead: follows the audio clock, scores each pass as it ends
  useEffect(() => {
    if (!playing) return;
    const len = rudiment.steps.length;
    let frame = 0;
    let last = -Infinity;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      const l = loop.current;
      if (!l) return;
      const now = l.now;
      const n = l.steps.findLast((s) => s.time <= now)?.n;
      if (n === undefined || n === last) return;
      const pass = Math.floor(n / len);
      if (n > 0 && pass > Math.floor(last / len)) {
        const done = [...strokes.current].filter(([k]) => Math.floor(k / len) === pass - 1).map(([, v]) => v);
        const good = done.filter((s) => s.mark === "hit");
        if (done.length) {
          setResult({
            hits: good.length,
            of: len,
            offsetMs: good.length ? Math.round((good.reduce((a, s) => a + s.offset, 0) / good.length) * 1000) : null,
          });
        }
        for (const k of strokes.current.keys()) if (k < pass * len) strokes.current.delete(k);
        // An early first stroke of the new pass keeps its mark
        setMarks(Object.fromEntries([...strokes.current].map(([k, v]) => [k % len, v.mark])));
      }
      last = n;
      setAt(n);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [playing, rudiment]);

  const strike = useCallback((hand: Hand) => {
    const l = (loop.current ??= new DrumLoop());
    l.hit(hand);
    setDown(hand);
    window.setTimeout(() => setDown((d) => (d === hand ? null : d)), 100);
    if (!playing) return;
    const now = l.now;
    // Nearest step, looking ahead past what is already scheduled
    const lastStep = l.steps.at(-1);
    if (!lastStep) return;
    const nearest = [...l.steps, { n: lastStep.n + 1, time: lastStep.time + l.interval }]
      .reduce((a, b) => (Math.abs(b.time - now) < Math.abs(a.time - now) ? b : a));
    if (nearest.n < 0) return;
    const len = rudiment.steps.length;
    const i = nearest.n % len;
    const mark: Mark = rudiment.steps[i] === hand ? "hit" : "miss";
    if (strokes.current.has(nearest.n)) return;
    strokes.current.set(nearest.n, { mark, offset: now - nearest.time });
    setMarks((m) => ({ ...m, [i]: mark }));
  }, [playing, rudiment]);

  // F and J on a keyboard, while the tile is playing
  useEffect(() => {
    if (!playing) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || (el.matches("input:not([type=range]), textarea"))) return;
      const hand = KEYS[e.key.toLowerCase()];
      if (hand) strike(hand);
      else if (e.key === "Escape") stop();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [playing, strike, stop]);

  // Silence it when the tab is hidden or the page is left
  useEffect(() => {
    const onHide = () => document.hidden && stop();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      loop.current?.close();
      loop.current = null;
    };
  }, [stop]);

  const len = rudiment.steps.length;
  const active = at !== null && at >= 0 ? at % len : null;
  const count = at !== null && at < 0 ? 5 - Math.ceil(-at / rudiment.subdivision) : null;
  const groups = Array.from({ length: Math.ceil(len / rudiment.subdivision) }, (_, g) =>
    rudiment.steps.slice(g * rudiment.subdivision, (g + 1) * rudiment.subdivision));

  let status = "";
  if (result) {
    const o = result.offsetMs;
    const timing = o === null ? "" : Math.abs(o) < 5 ? " · on the beat" : ` · ${Math.abs(o)} ms ${o < 0 ? "early" : "late"}`;
    status = `${result.hits} of ${result.of} correct${timing}`;
  }

  return (
    <div className="drum">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Rudiment">
        {RUDIMENTS.map((r) => (
          <button
            key={r.key}
            type="button"
            className="chip"
            aria-pressed={r.key === rudiment.key}
            onClick={() => {
              setRudiment(r);
              setResult(null);
              if (playing) void play(r);
            }}
          >
            {r.name}
          </button>
        ))}
      </div>

      <div className="drum-steps" role="img" aria-label={`Sticking: ${groups.map((g) => g.join(" ")).join(", ")}`}>
        {groups.map((g, gi) => (
          <span key={gi} className="drum-beat">
            {g.map((hand, si) => {
              const i = gi * rudiment.subdivision + si;
              return (
                <span key={i} className="drum-step" data-hand={hand} data-on={active === i || undefined} data-mark={marks[i]}>
                  {hand}
                </span>
              );
            })}
          </span>
        ))}
      </div>

      <p className="drum-status">
        {count !== null ? <><span className="muted">Count-in</span> <span className="drum-count">{count}</span></> : status}
      </p>

      <div className="drum-pads">
        {(["L", "R"] as const).map((hand) => (
          <button
            key={hand}
            type="button"
            className="drum-pad"
            data-down={down === hand || undefined}
            aria-label={hand === "L" ? "Left hand pad" : "Right hand pad"}
            onPointerDown={(e) => {
              e.preventDefault();
              strike(hand);
            }}
            onKeyDown={(e) => {
              if (!e.repeat && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                strike(hand);
              }
            }}
          >
            {hand === "L" ? "Left" : "Right"}
            <kbd>{hand === "L" ? "F" : "J"}</kbd>
          </button>
        ))}
      </div>

      <div className="drum-controls">
        <button type="button" className="btn btn--primary drum-play" onClick={() => (playing ? stop() : void play())}>
          {playing ? "Stop" : "Play"}
        </button>
        <label className="drum-tempo">
          <span className="tabular-nums">{bpm} BPM</span>
          <input
            type="range"
            min={40}
            max={140}
            step={5}
            value={bpm}
            aria-label="Tempo"
            aria-valuetext={`${bpm} beats per minute`}
            onChange={(e) => {
              const v = Number(e.target.value);
              setBpm(v);
              loop.current?.setBpm(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
