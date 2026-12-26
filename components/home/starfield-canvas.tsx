"use client";

import { useEffect, useRef, useState } from "react";
import type * as Three from "three";

/**
 * Interactive starfield layered behind the hero, dark mode only.
 * Keeps the original dense pinpoints and mouse/touch parallax, without
 * the aurora, Earth limb, or atmospheric glow.
 */
export function StarfieldCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const threeRef = useRef<typeof Three | null>(null);
  const [threeReady, setThreeReady] = useState(false);
  const [useFallback, setUseFallback] = useState<boolean | null>(null);

  useEffect(() => {
    if (useFallback !== false) return;
    let cancelled = false;
    import("three").then((THREE) => {
      if (cancelled) return;
      threeRef.current = THREE;
      setThreeReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [useFallback]);

  useEffect(() => {
    const hasWebGL = (() => {
      try {
        const probe = (id: string) => {
          const c = document.createElement("canvas");
          const gl = c.getContext(id, { failIfMajorPerformanceCaveat: false });
          if (gl && "getExtension" in gl) {
            gl.getExtension("WEBGL_lose_context")?.loseContext();
          }
          return !!gl;
        };
        return probe("webgl") || probe("experimental-webgl") || probe("webgl2");
      } catch {
        return false;
      }
    })();

    setUseFallback(!hasWebGL);
  }, []);

  useEffect(() => {
    if (useFallback !== false || !threeReady) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const THREE = threeRef.current;
    if (!container || !canvas || !THREE) return;

    const isMobile = window.innerWidth < 768;
    const targetFPS = isMobile ? 30 : 60;
    const frameInterval = 1000 / targetFPS;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      50,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: isMobile ? "default" : "high-performance",
      failIfMajorPerformanceCaveat: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
    });
    renderer.setClearColor(0x09090b, 1);
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5)
    );
    renderer.setSize(
      Math.max(container.clientWidth, 1),
      Math.max(container.clientHeight, 1)
    );

    const uniforms = {
      uResolution: {
        value: new THREE.Vector2(container.clientWidth, container.clientHeight),
      },
      uMouse: { value: new THREE.Vector2(0, 0) },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: buildFragmentShader(!isMobile),
      uniforms,
      depthWrite: false,
      depthTest: false,
    });

    function frustumSizeAt(distance: number) {
      const vFov = (camera.fov * Math.PI) / 180;
      const height = 2 * Math.tan(vFov / 2) * distance;
      const width = height * camera.aspect;
      return { width, height };
    }

    let { width, height } = frustumSizeAt(camera.position.z);
    let geometry = new THREE.PlaneGeometry(width * 1.3, height * 1.3);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const mouseTarget = { x: 0, y: 0 };
    const mouseCurrent = { x: 0, y: 0 };

    function updateMouseFromClient(clientX: number, clientY: number) {
      const rect = container!.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((clientY - rect.top) / rect.height) * 2 - 1);
      mouseTarget.x = Math.max(-1, Math.min(1, nx));
      const clampedY = Math.max(-1, Math.min(1, ny));
      mouseTarget.y = clampedY < 0 ? clampedY * 0.22 : clampedY * 0.55;
    }
    const onMouseMove = (e: MouseEvent) =>
      updateMouseFromClient(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) updateMouseFromClient(t.clientX, t.clientY);
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    function handleResize() {
      if (!THREE) return;
      const w = container!.clientWidth;
      const h = container!.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
      const size = frustumSizeAt(camera.position.z);
      geometry.dispose();
      geometry = new THREE.PlaneGeometry(size.width * 1.3, size.height * 1.3);
      mesh.geometry = geometry;
      mesh.position.y = 0;
    }
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let isVisible = true;
    let intersectionObserver: IntersectionObserver | null = null;
    if (!isMobile) {
      intersectionObserver = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
        },
        { threshold: 0 }
      );
      intersectionObserver.observe(container);
    }

    handleResize();
    requestAnimationFrame(handleResize);

    let rafId = 0;
    let lastFrameTime = 0;

    function tick(now: number) {
      rafId = requestAnimationFrame(tick);
      if (document.hidden || !isVisible) return;

      const elapsed = now - lastFrameTime;
      if (elapsed < frameInterval) return;
      lastFrameTime = now - (elapsed % frameInterval);

      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.022;
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.022;
      camera.position.x = mouseCurrent.x * 0.22;
      camera.position.y = mouseCurrent.y * 0.055 + 0.1;
      camera.lookAt(0, 0.1, 0);
      uniforms.uMouse.value.set(mouseCurrent.x, mouseCurrent.y);

      renderer.render(scene, camera);
    }
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [threeReady, useFallback]);

  if (useFallback === null) return null;
  if (useFallback) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 opacity-0 dark:opacity-100"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

function buildFragmentShader(highQuality: boolean) {
  const starDensity = highQuality ? 220.0 : 110.0;

  return `
    varying vec2 vUv;
    uniform vec2 uResolution;
    uniform vec2 uMouse;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    void main() {
      vec2 uv = vUv;
      vec2 p = (uv - 0.5) * vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
      p += vec2(uMouse.x * 0.02, uMouse.y * 0.008);

      vec3 col = vec3(0.008, 0.01, 0.018);

      // Dense pinpoints that drift with the damped mouse/touch parallax.
      vec2 starUv = (uv + vec2(uMouse.x * 0.008, uMouse.y * 0.005)) * ${starDensity.toFixed(1)};
      vec2 starCell = floor(starUv);
      float starRand = hash(starCell);
      if (starRand > 0.978) {
        float brightness = 0.55 + 0.45 * fract(starRand * 17.0);
        float starSize = 0.045 + 0.09 * fract(starRand * 31.0);
        float d = length(fract(starUv) - 0.5);
        col += vec3(0.9, 0.95, 1.0) * smoothstep(starSize, 0.0, d) * brightness * 0.95;
      }

      float vig = smoothstep(1.15, 0.2, length(p));
      col *= mix(0.6, 1.0, vig);

      vec3 bgColor = vec3(0.008, 0.01, 0.018);
      float bottomTrail = smoothstep(0.0, 0.11, uv.y);
      col = mix(bgColor, col, bottomTrail);

      gl_FragColor = vec4(col, 1.0);
    }
  `;
}
