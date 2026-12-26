import { useEffect, useRef } from "react";

/**
 * A quiet grid of points that parts around the cursor and warms to ember near it.
 * Reads like a sensor field: a nod to access-control hardware without being literal.
 */
export default function DotField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const GAP = 26;
    let w = 0, h = 0, dpr = 1, id = 0;
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    let visible = true;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (calm) draw(0);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      mouse.x += (mouse.tx - mouse.x) * 0.12;
      mouse.y += (mouse.ty - mouse.y) * 0.12;
      const R = 170;
      for (let y = GAP / 2; y < h; y += GAP) {
        for (let x = GAP / 2; x < w; x += GAP) {
          const dx = x - mouse.x, dy = y - mouse.y;
          const d = Math.hypot(dx, dy);
          const f = Math.max(0, 1 - d / R);
          const wave = calm ? 0 : Math.sin(x * 0.012 + t * 0.0006) * Math.cos(y * 0.014 + t * 0.0004);
          const push = f * f * 18;
          const px = x + (d ? (dx / d) * push : 0);
          const py = y + (d ? (dy / d) * push : 0);
          const size = 0.9 + f * 1.6 + wave * 0.25;
          const a = 0.13 + f * 0.75 + wave * 0.05;
          ctx.fillStyle = f > 0.02 ? `rgba(255,${Math.round(106 + (1 - f) * 120)},${Math.round(61 + (1 - f) * 160)},${a})` : `rgba(237,234,227,${a})`;
          ctx.beginPath();
          ctx.arc(px, py, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const loop = (t: number) => {
      if (visible) draw(t);
      id = requestAnimationFrame(loop);
    };

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.tx = e.clientX - r.left;
      mouse.ty = e.clientY - r.top;
    };
    const leave = () => {
      mouse.tx = -9999;
      mouse.ty = -9999;
    };

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    resize();
    window.addEventListener("resize", resize);
    if (!calm) {
      window.addEventListener("pointermove", move, { passive: true });
      document.addEventListener("pointerleave", leave);
      id = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={className} />;
}
