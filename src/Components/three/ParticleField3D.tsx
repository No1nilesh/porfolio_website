import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * A 3D terrain of points seen in perspective. It rolls slowly like a swell, and
 * wherever the cursor lands on it, the surface lifts and sends out a ripple that
 * warms from paper to ember. Rendered with a single shader-driven Points object.
 */

const COLS = 220;
const ROWS = 110;
const WIDTH = 30;
const DEPTH = 16;

const vertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;      // cursor position on the plane (x, z)
  uniform float uHover;     // 0..1 eased presence of the cursor
  uniform float uPixel;
  varying float vHeat;
  varying float vFade;

  void main() {
    vec3 p = position;
    // Slow layered swell
    float swell = sin(p.x * 0.35 + uTime * 0.55) * 0.28
                + cos(p.z * 0.5 + uTime * 0.4) * 0.22
                + sin((p.x + p.z) * 0.18 + uTime * 0.25) * 0.35;

    // Cursor: lift + travelling ripple
    float d = distance(p.xz, uMouse);
    float lift = exp(-d * d * 0.3) * 0.8;
    float ripple = sin(d * 2.6 - uTime * 3.2) * exp(-d * 0.45) * 0.35;
    float cursor = (lift + ripple) * uHover;

    p.y += swell + cursor;

    vHeat = clamp(exp(-d * d * 0.12) * uHover + max(swell, 0.0) * 0.25, 0.0, 1.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vFade = smoothstep(-26.0, -4.0, mv.z);   // fade into the distance
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uPixel * (1.4 + vHeat * 2.2) * (7.0 / -mv.z);
  }
`;

const fragment = /* glsl */ `
  varying float vHeat;
  varying float vFade;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float soft = smoothstep(0.5, 0.15, r);
    vec3 paper = vec3(0.93, 0.92, 0.89);
    vec3 ember = vec3(1.0, 0.416, 0.239);
    vec3 col = mix(paper, ember, smoothstep(0.08, 0.7, vHeat));
    float alpha = soft * vFade * (0.22 + vHeat * 0.75);
    gl_FragColor = vec4(col, alpha);
  }
`;

function Terrain({ pointer, calm }: { pointer: React.RefObject<{ x: number; y: number; inside: boolean }>; calm: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const pos = new Float32Array(COLS * ROWS * 3);
    let i = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        pos[i++] = (c / (COLS - 1) - 0.5) * WIDTH;
        pos[i++] = 0;
        pos[i++] = -(r / (ROWS - 1)) * DEPTH + 2;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, -3) },
      uHover: { value: 0 },
      uPixel: { value: Math.min(window.devicePixelRatio || 1, 2) },
    }),
    [],
  );

  const ray = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);

  useFrame(({ camera, gl }, dt) => {
    const m = mat.current;
    if (!m) return;
    const u = m.uniforms;
    if (!calm) u.uTime.value += dt;

    const p = pointer.current;
    let target = 0;
    if (p?.inside) {
      const rect = gl.domElement.getBoundingClientRect();
      ndc.set(((p.x - rect.left) / rect.width) * 2 - 1, -((p.y - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      if (ray.ray.intersectPlane(plane, hit)) {
        const mouse = u.uMouse.value as THREE.Vector2;
        mouse.x = THREE.MathUtils.damp(mouse.x, hit.x, 6, dt);
        mouse.y = THREE.MathUtils.damp(mouse.y, hit.z, 6, dt);
        target = 1;
      }
    }
    u.uHover.value = THREE.MathUtils.damp(u.uHover.value, target, 3, dt);

    // gentle camera drift toward the cursor for parallax depth
    const tx = p?.inside ? ndc.x * 0.6 : 0;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, tx, 2, dt);
    camera.lookAt(0, -0.4, -4);
  });

  return (
    <points geometry={geometry}>
      <shaderMaterial
        ref={mat}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function ParticleField3D({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0, inside: false });
  const [visible, setVisible] = useState(true);
  const [calm] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    // Track the pointer on the window: the canvas sits behind the hero text
    const move = (e: PointerEvent) => {
      const r = host.current!.getBoundingClientRect();
      pointer.current.x = e.clientX;
      pointer.current.y = e.clientY;
      pointer.current.inside = e.clientY >= r.top && e.clientY <= r.bottom;
    };
    const leave = () => (pointer.current.inside = false);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(host.current!);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={host} className={className} aria-hidden>
      <Canvas
        frameloop={visible ? (calm ? "demand" : "always") : "never"}
        dpr={[1, 2]}
        camera={{ position: [0, 2.4, 6.5], fov: 50 }}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      >
        <Terrain pointer={pointer} calm={calm} />
      </Canvas>
    </div>
  );
}
