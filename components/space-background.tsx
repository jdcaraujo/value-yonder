"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/lib/theme";

interface Star {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  twinkleSpeed: number;
  twinkleOffset: number;
  bright: boolean;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  length: number;
  opacity: number;
  width: number;
}

/**
 * Dark-mode sky: a starfield behind the page and shooting stars on a separate
 * layer above the tiles, so they cross the whole frame. Draws nothing in light
 * mode; under reduced motion the stars are still and there are no meteors.
 */
export function SpaceBackground() {
  const skyRef = useRef<HTMLCanvasElement>(null);
  const meteorRef = useRef<HTMLCanvasElement>(null);
  const { theme, mounted } = useTheme();

  useEffect(() => {
    const sky = skyRef.current;
    const over = meteorRef.current;
    if (!sky || !over) return;
    const sctx = sky.getContext("2d");
    const mctx = over.getContext("2d");
    if (!sctx || !mctx) return;

    // Wait for `mounted` so light-mode visitors never see a frame of the dark sky.
    if (!mounted || theme === "light") {
      sctx.clearRect(0, 0, sky.width, sky.height);
      mctx.clearRect(0, 0, over.width, over.height);
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2); // crisp on Retina
    let w = 0;
    let h = 0;
    let animationId = 0;
    let stars: Star[] = [];
    let meteors: Meteor[] = [];
    let nextMeteorAt = 1500; // first one shortly after load
    let lastT = 0; // meteors move by elapsed time, so 120 Hz screens don't double their speed

    function size(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      size(sky!, sctx!);
      size(over!, mctx!);
      initStars();
      if (reduceMotion) drawSky(0);
    }

    function initStars() {
      const count = Math.floor((w * h) / 2600);
      stars = Array.from({ length: count }, () => {
        const bright = Math.random() < 0.025;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          // Mostly small stars, a few big ones.
          radius: bright ? 1.4 + Math.random() * 0.8 : 0.35 + Math.random() ** 3 * 1.2,
          opacity: bright ? 0.9 : Math.random() * 0.6 + 0.3,
          twinkleSpeed: Math.random() * 0.0025 + 0.0008,
          twinkleOffset: Math.random() * Math.PI * 2,
          bright,
        };
      });
    }

    function drawSky(t: number) {
      const ctx = sctx!;
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#06070d");
      bg.addColorStop(0.5, "#0a0b15");
      bg.addColorStop(1, "#06070e");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Cyan bloom from the top-right, as on the old homepage.
      const bloom = ctx.createRadialGradient(w * 0.82, h * 0.04, 0, w * 0.82, h * 0.04, w * 0.5);
      bloom.addColorStop(0, "rgba(6,182,212,0.12)");
      bloom.addColorStop(1, "rgba(6,182,212,0)");
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, w, h);

      for (const s of stars) {
        const twinkle = Math.sin(t * s.twinkleSpeed + s.twinkleOffset);
        const a = reduceMotion ? s.opacity : s.opacity * (0.65 + 0.35 * twinkle);
        if (s.bright) {
          const halo = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.radius * 5);
          halo.addColorStop(0, `rgba(210,240,255,${a * 0.35})`);
          halo.addColorStop(1, "rgba(210,240,255,0)");
          ctx.fillStyle = halo;
          ctx.fillRect(s.x - s.radius * 5, s.y - s.radius * 5, s.radius * 10, s.radius * 10);
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.fill();
      }
    }

    function spawnMeteor() {
      // Enter from the top or the right edge and cross the screen toward the bottom-left.
      const angle = Math.PI * (0.68 + Math.random() * 0.14); // ~122–148°
      const speed = 10 + Math.random() * 7;
      meteors.push({
        x: w * (0.25 + Math.random() * 0.85),
        y: h * (-0.05 + Math.random() * 0.35),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 55 + Math.random() * 45,
        length: 160 + Math.random() * 160,
        opacity: 0.75 + Math.random() * 0.25,
        width: 1.6 + Math.random() * 1.0,
      });
    }

    function drawMeteors(t: number) {
      const ctx = mctx!;
      ctx.clearRect(0, 0, w, h);
      // Elapsed time in 60 fps frames (1 at 60 Hz, 0.5 at 120 Hz); capped after a hidden tab.
      const step = lastT ? Math.min((t - lastT) / (1000 / 60), 3) : 1;
      lastT = t;

      if (t > nextMeteorAt) {
        spawnMeteor();
        if (Math.random() < 0.2) setTimeout(spawnMeteor, 250 + Math.random() * 400); // the odd pair
        nextMeteorAt = t + 6000 + Math.random() * 8000; // every 6–14 s
      }

      meteors = meteors.filter((m) => m.life < m.maxLife);
      for (const m of meteors) {
        const p = m.life / m.maxLife;
        const fade = p < 0.12 ? p / 0.12 : 1 - (p - 0.12) / 0.88;
        const alpha = m.opacity * fade;
        const len = Math.hypot(m.vx, m.vy);
        const tailX = m.x - (m.vx / len) * m.length;
        const tailY = m.y - (m.vy / len) * m.length;

        const grad = ctx.createLinearGradient(tailX, tailY, m.x, m.y);
        grad.addColorStop(0, "rgba(255,255,255,0)");
        grad.addColorStop(0.55, `rgba(160,230,255,${alpha * 0.35})`);
        grad.addColorStop(1, `rgba(255,255,255,${alpha})`);
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(m.x, m.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = m.width;
        ctx.lineCap = "round";
        ctx.stroke();

        // Glowing head.
        const head = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 8);
        head.addColorStop(0, `rgba(255,255,255,${alpha})`);
        head.addColorStop(0.35, `rgba(190,240,255,${alpha * 0.45})`);
        head.addColorStop(1, "rgba(190,240,255,0)");
        ctx.fillStyle = head;
        ctx.fillRect(m.x - 8, m.y - 8, 16, 16);

        m.x += m.vx * step;
        m.y += m.vy * step;
        m.life += step;
      }
    }

    function frame(t: number) {
      drawSky(t);
      drawMeteors(t);
      animationId = requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener("resize", resize);
    if (!reduceMotion) animationId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, [theme, mounted]);

  return (
    <>
      <canvas ref={skyRef} className="pointer-events-none fixed inset-0 -z-10 h-full w-full" aria-hidden="true" />
      {/* Above the tiles (below the nav), so shooting stars cross the whole frame. */}
      <canvas
        ref={meteorRef}
        className="pointer-events-none fixed inset-0 z-40 h-full w-full"
        style={{ mixBlendMode: "screen" }}
        aria-hidden="true"
      />
    </>
  );
}
