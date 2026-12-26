import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "../../lib/utils";

/**
 * Liquid Glass: real refraction, not just blur.
 *
 * We generate a displacement map for the element's exact shape and feed it to an
 * SVG feDisplacementMap used as a `backdrop-filter`. Each colour channel is
 * displaced by a slightly different amount for chromatic fringing at the rim,
 * and a CSS "sheen" layer adds the specular highlights.
 *
 *  - "pill": a convex bezel, so content bends only near the edges (UI controls)
 *  - "drop": a spherical lens that magnifies like a water droplet
 *
 * Chromium renders SVG backdrop filters; Safari and Firefox fall back to a
 * blurred, saturated glass with the same highlights.
 */

export type GlassShape = "pill" | "drop";

const mapCache = new Map<string, string>();

function displacementMap(w: number, h: number, radius: number, bezel: number, shape: GlassShape) {
  const key = `${w}x${h}r${radius}b${bezel}${shape}`;
  const hit = mapCache.get(key);
  if (hit) return hit;

  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(radius, w / 2, h / 2);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - cx;
      const py = y + 0.5 - cy;
      let dx = 0;
      let dy = 0;

      if (shape === "drop") {
        // Spherical lens: sample toward the centre, increasingly near the rim → magnification
        const R = Math.min(w, h) / 2;
        const vx = px / R;
        const vy = py / R;
        const t = Math.hypot(vx, vy);
        if (t < 1 && t > 0) {
          const mag = 1 - Math.sqrt(1 - t * t); // 0 at centre → 1 at the rim
          dx = -(vx / t) * mag;
          dy = -(vy / t) * mag;
        }
      } else {
        // Rounded-rect signed distance + outward normal
        const qx = Math.abs(px) - (w / 2 - r);
        const qy = Math.abs(py) - (h / 2 - r);
        const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
        const inside = Math.min(Math.max(qx, qy), 0);
        const dist = -(outside + inside - r); // >0 inside
        if (dist > 0 && dist < bezel) {
          let nx: number;
          let ny: number;
          if (qx > 0 && qy > 0) {
            const l = Math.hypot(qx, qy) || 1;
            nx = (qx / l) * Math.sign(px);
            ny = (qy / l) * Math.sign(py);
          } else if (qx > qy) {
            nx = Math.sign(px);
            ny = 0;
          } else {
            nx = 0;
            ny = Math.sign(py);
          }
          const x01 = 1 - dist / bezel; // 1 at the rim → 0 where the bezel ends
          const mag = 1 - Math.sqrt(1 - x01 * x01); // convex squircle profile
          dx = -nx * mag;
          dy = -ny * mag;
        }
      }

      const i = (y * w + x) * 4;
      img.data[i] = 128 + dx * 127;
      img.data[i + 1] = 128 + dy * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const url = c.toDataURL();
  mapCache.set(key, url);
  return url;
}

const supportsSvgBackdrop = (() => {
  if (typeof navigator === "undefined") return false;
  const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands;
  return !!brands?.some((b) => /Chromium/i.test(b.brand));
})();

type Props = {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  shape?: GlassShape;
  radius?: number; // px; 999 = fully rounded
  bezel?: number; // px width of the refracting rim (pill)
  strength?: number; // displacement scale in px
  dispersion?: number; // per-channel spread for the chromatic rim (0 = none)
  tint?: string; // background tint under the sheen
  as?: "div" | "span";
};

export default function LiquidGlass({
  children,
  className,
  style,
  shape = "pill",
  radius = 999,
  bezel = 16,
  strength = 38,
  dispersion = 0.035,
  tint = "rgb(255 255 255 / 0.035)",
  as: Tag = "div",
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const id = `lg${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // offsetWidth/Height are the border-box size and ignore transforms (the drop is
    // scaled while it moves), which is exactly the space the filter must cover.
    const ro = new ResizeObserver(() => setSize({ w: Math.max(1, el.offsetWidth), h: Math.max(1, el.offsetHeight) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const map = useMemo(
    () => (supportsSvgBackdrop && size ? displacementMap(size.w, size.h, shape === "drop" ? size.w / 2 : radius, bezel, shape) : null),
    [size, radius, bezel, shape],
  );

  const br = shape === "drop" ? "50%" : radius;
  const backdrop = map ? `url(#${id}) saturate(1.5) brightness(1.06)` : "blur(14px) saturate(1.6) brightness(1.06)";

  return (
    <Tag
      ref={ref as never}
      className={cn("relative isolate", shape === "drop" ? "lg-drop" : "lg-pill", className)}
      style={{ borderRadius: br, backdropFilter: backdrop, WebkitBackdropFilter: map ? undefined : backdrop, background: tint, ...style }}
    >
      {map && size && (
        <svg aria-hidden width="0" height="0" className="absolute">
          <filter id={id} x="0" y="0" width={size.w} height={size.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={map} x="0" y="0" width={size.w} height={size.h} preserveAspectRatio="none" result="map" />
            {/* Red, green and blue refract by slightly different amounts → chromatic rim */}
            <feDisplacementMap in="SourceGraphic" in2="map" scale={strength} xChannelSelector="R" yChannelSelector="G" result="dR" />
            <feColorMatrix in="dR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={strength * (1 - dispersion)} xChannelSelector="R" yChannelSelector="G" result="dG" />
            <feColorMatrix in="dG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={strength * (1 - dispersion * 2)} xChannelSelector="R" yChannelSelector="G" result="dB" />
            <feColorMatrix in="dB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
            <feBlend in="r" in2="g" mode="screen" result="rg" />
            <feBlend in="rg" in2="b" mode="screen" />
          </filter>
        </svg>
      )}
      <span aria-hidden className="lg-sheen" style={{ borderRadius: br }} />
      {children}
    </Tag>
  );
}
