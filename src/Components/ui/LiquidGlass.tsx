import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "../../lib/utils";

/**
 * Liquid Glass: a clear slab whose edge bends what is behind it.
 *
 * We generate a displacement map for the element's exact shape and feed it to an
 * SVG feDisplacementMap used as a `backdrop-filter`. The colour channels are
 * displaced by slightly different amounts, which gives the rim a faint fringe.
 * CSS adds the rest: a hairline of light on the rim and a soft contact shadow.
 *
 * Chromium renders SVG backdrop filters; Safari and Firefox get a blurred glass
 * with the same rim. Never animate opacity on a parent of this component: the
 * parent becomes the backdrop root and the glass has nothing left to sample.
 */

const mapCache = new Map<string, string>();

function displacementMap(w: number, h: number, radius: number, bezel: number) {
  const key = `${w}x${h}r${radius}b${bezel}`;
  const hit = mapCache.get(key);
  if (hit) return hit;

  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  const r = Math.min(radius, w / 2, h / 2);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - w / 2;
      const py = y + 0.5 - h / 2;
      let dx = 0;
      let dy = 0;

      // Rounded-rect signed distance + outward normal
      const qx = Math.abs(px) - (w / 2 - r);
      const qy = Math.abs(py) - (h / 2 - r);
      const dist = r - Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - Math.min(Math.max(qx, qy), 0); // >0 inside
      if (dist > 0 && dist < bezel) {
        let nx = 0;
        let ny = 0;
        if (qx > 0 && qy > 0) {
          const l = Math.hypot(qx, qy) || 1;
          nx = (qx / l) * Math.sign(px);
          ny = (qy / l) * Math.sign(py);
        } else if (qx > qy) nx = Math.sign(px);
        else ny = Math.sign(py);
        const t = 1 - dist / bezel; // 1 at the rim → 0 where the bezel ends
        const mag = 1 - Math.sqrt(1 - t * t); // convex profile
        dx = -nx * mag;
        dy = -ny * mag;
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
  radius?: number; // px; 999 = fully rounded
  bezel?: number; // px width of the refracting rim
  strength?: number; // displacement scale in px
  dispersion?: number; // per-channel spread for the chromatic rim (0 = none)
  tint?: string; // fill behind the content
};

export default function LiquidGlass({
  children,
  className,
  style,
  radius = 999,
  bezel = 14,
  strength = 46,
  dispersion = 0.05,
  // smoked, so light text stays readable when something bright passes behind
  tint = "linear-gradient(rgb(255 255 255 / 0.05), rgb(255 255 255 / 0.05)), rgb(13 13 16 / 0.7)",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const id = `lg${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // offsetWidth/Height are the border box and ignore transforms: the space the filter must cover
    const ro = new ResizeObserver(() => setSize({ w: Math.max(1, el.offsetWidth), h: Math.max(1, el.offsetHeight) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const map = useMemo(() => (supportsSvgBackdrop && size ? displacementMap(size.w, size.h, radius, bezel) : null), [size, radius, bezel]);
  const backdrop = map ? `blur(1.5px) url(#${id}) saturate(1.35)` : "blur(14px) saturate(1.5)";

  return (
    <div
      ref={ref}
      className={cn("lg relative isolate", className)}
      style={{ borderRadius: radius, backdropFilter: backdrop, WebkitBackdropFilter: map ? undefined : backdrop, background: tint, ...style }}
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
      <span aria-hidden className="lg-rim" />
      {children}
    </div>
  );
}
