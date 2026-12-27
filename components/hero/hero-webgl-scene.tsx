"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { createSeamlessCloudTexture } from "@/components/hero/shaders/cloud-texture";
import {
  cloudFragmentShader,
  cloudVertexShader,
} from "@/components/hero/shaders/cloud-shaders";
import {
  particleFallbackVertexShader,
  particleFragmentShader,
  particleVertexShader,
  positionFragmentShader,
  simPassthroughVertexShader,
  velocityFragmentShader,
} from "@/components/hero/shaders/particle-shaders";
import {
  buildCloudShowcaseMorphTargets,
  buildDetailedSculptedFigure,
  type SampledFigureData,
} from "@/components/hero/geometry/figure-sampler";

interface CloudLayerConfig {
  role: number;
  z: number;
  width: number;
  height: number;
  opacity: number;
  driftSpeed: number;
  scale: number;
  seed: number;
  warmth: number;
  parallaxX: number;
  parallaxY: number;
  parallaxZ: number;
  rotZ: number;
  duration: number;
  renderOrder: number;
}

const CLOUD_LAYERS: CloudLayerConfig[] = [
  {
    role: 0,
    z: -16,
    width: 48,
    height: 30,
    opacity: 1.0,
    driftSpeed: 0.008,
    scale: 0.6,
    seed: 1.0,
    warmth: 1.0,
    parallaxX: 0.14,
    parallaxY: 0.08,
    parallaxZ: 0.0,
    rotZ: 0.0,
    duration: 2.6,
    renderOrder: 0,
  },
  {
    role: 1,
    z: -10.5,
    width: 40,
    height: 24,
    opacity: 0.68,
    driftSpeed: 0.014,
    scale: 0.92,
    seed: 2.7,
    warmth: 0.85,
    parallaxX: 0.42,
    parallaxY: 0.22,
    parallaxZ: 0.12,
    rotZ: 0.008,
    duration: 2.2,
    renderOrder: 1,
  },
  {
    role: 2,
    z: -6.0,
    width: 32,
    height: 20,
    opacity: 0.78,
    driftSpeed: 0.02,
    scale: 1.12,
    seed: 5.4,
    warmth: 0.74,
    parallaxX: 0.74,
    parallaxY: 0.36,
    parallaxZ: 0.22,
    rotZ: -0.016,
    duration: 1.75,
    renderOrder: 2,
  },
  {
    role: 3,
    z: -4.8,
    width: 30,
    height: 19,
    opacity: 0.82,
    driftSpeed: -0.017,
    scale: 1.18,
    seed: 8.9,
    warmth: 1.24,
    parallaxX: 0.92,
    parallaxY: 0.44,
    parallaxZ: -0.2,
    rotZ: 0.018,
    duration: 1.42,
    renderOrder: 3,
  },
  {
    role: 4,
    z: 2.1,
    width: 18,
    height: 12,
    opacity: 0.42,
    driftSpeed: 0.026,
    scale: 1.05,
    seed: 13.2,
    warmth: 1.02,
    parallaxX: 1.15,
    parallaxY: 0.56,
    parallaxZ: 0.22,
    rotZ: 0.012,
    duration: 0.95,
    renderOrder: 10,
  },
];

/**
 * Cyclical Hero Particle Morphogenesis Timeline (slower, calmer 3.5s holds):
 *  - 0.0s .. 4.5s  : Hold Hero Sculpture at original center position
 *  - 4.5s .. 5.8s  : Morph & glide Hero -> Right-Side Dense Cloud + "AWS"
 *  - 5.8s .. 9.3s  : Hold Right-Side Dense Cloud + "AWS" (3.5s)
 *  - 9.3s .. 10.2s : Morph "AWS" -> "BACKEND" on right side
 *  - 10.2s .. 13.7s: Hold Right-Side Dense Cloud + "BACKEND" (3.5s)
 *  - 13.7s .. 14.6s: Morph "BACKEND" -> "WEB DESIGN" on right side
 *  - 14.6s .. 18.1s: Hold Right-Side Dense Cloud + "WEB DESIGN" (3.5s)
 *  - 18.1s .. 19.6s: Morph & glide back Right-Side Cloud -> Hero Sculpture at center
 *  - 19.6s .. 20.4s: Rest before next cycle
 */
const CYCLE_DURATION = 20.4;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function HeroWebGLScene() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const isSmallViewport = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
        stencil: false,
        depth: false,
      });
    } catch {
      return;
    }

    const getCappedDpr = () => Math.min(window.devicePixelRatio || 1, 1.75);
    let dpr = getCappedDpr();
    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x0a0a0b, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.sortObjects = true;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 0.04, 6.2);

    const camXTo = gsap.quickTo(camera.position, "x", {
      duration: 1.5,
      ease: "power3.out",
    });
    const camYTo = gsap.quickTo(camera.position, "y", {
      duration: 1.5,
      ease: "power3.out",
    });

    const cloudTexture = createSeamlessCloudTexture(256);

    const cloudMaterials: THREE.ShaderMaterial[] = [];
    const cloudGeometries: THREE.PlaneGeometry[] = [];
    const cloudParallaxControllers: Array<{
      cfg: CloudLayerConfig;
      mesh: THREE.Mesh;
      xTo: gsap.QuickToFunc;
      yTo: gsap.QuickToFunc;
      zTo: gsap.QuickToFunc;
      rotTo: gsap.QuickToFunc;
    }> = [];

    for (const cfg of CLOUD_LAYERS) {
      const geo = new THREE.PlaneGeometry(cfg.width, cfg.height, 1, 1);
      const mat = new THREE.ShaderMaterial({
        vertexShader: cloudVertexShader,
        fragmentShader: cloudFragmentShader,
        transparent: cfg.role > 0,
        depthWrite: false,
        depthTest: false,
        blending: THREE.NormalBlending,
        uniforms: {
          uCloudTex: { value: cloudTexture },
          uTime: { value: 0 },
          uResolution: { value: new THREE.Vector2(width, height) },
          uCursorNdc: { value: new THREE.Vector2(0, 0) },
          uCursorVel: { value: new THREE.Vector2(0, 0) },
          uCursorSpeed: { value: 0 },
          uLayerRole: { value: cfg.role },
          uOpacity: { value: cfg.opacity },
          uDriftSpeed: { value: cfg.driftSpeed },
          uScale: { value: cfg.scale },
          uSeed: { value: cfg.seed },
          uWarmth: { value: cfg.warmth },
          uReducedMotion: { value: prefersReducedMotion ? 1.0 : 0.0 },
        },
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(0, 0, cfg.z);
      mesh.renderOrder = cfg.renderOrder;
      mesh.frustumCulled = false;
      scene.add(mesh);

      cloudGeometries.push(geo);
      cloudMaterials.push(mat);

      cloudParallaxControllers.push({
        cfg,
        mesh,
        xTo: gsap.quickTo(mesh.position, "x", {
          duration: cfg.duration,
          ease: "power3.out",
        }),
        yTo: gsap.quickTo(mesh.position, "y", {
          duration: cfg.duration,
          ease: "power3.out",
        }),
        zTo: gsap.quickTo(mesh.position, "z", {
          duration: cfg.duration * 1.15,
          ease: "power2.out",
        }),
        rotTo: gsap.quickTo(mesh.rotation, "z", {
          duration: cfg.duration * 1.1,
          ease: "power2.out",
        }),
      });
    }

    // Central Sculptural GPU Particle Figure + Dense Cloud Showcase Morph Engine
    const texSize = isSmallViewport ? 160 : 256;
    const figureGroup = new THREE.Group();

    // Dual anchor transforms: Hero rests at original center position, while Dense Cloud + Words glide smoothly to the right side!
    const heroPose = { x: 0.38, y: -0.18, scale: 1.18 };
    const cloudPose = { x: 1.9, y: 0.06, scale: 0.94 };

    const updateFigureFraming = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      const halfFrustumW =
        Math.tan(THREE.MathUtils.degToRad(42 / 2)) * 6.2 * aspect;

      if (w < 640) {
        heroPose.x = 0;
        heroPose.y = -0.3;
        heroPose.scale = 0.9;
        cloudPose.x = 0;
        cloudPose.y = -0.42;
        cloudPose.scale = 0.72;
      } else if (w < 1024) {
        heroPose.x = 0.28;
        heroPose.y = -0.2;
        heroPose.scale = 1.06;
        cloudPose.x = halfFrustumW * 0.44;
        cloudPose.y = 0.02;
        cloudPose.scale = 0.84;
      } else {
        // Original hero character position
        heroPose.x = 0.38;
        heroPose.y = -0.18;
        heroPose.scale = 1.18;
        // Right-side showcase position clear of the left headline
        cloudPose.x = halfFrustumW * 0.52;
        cloudPose.y = 0.08;
        cloudPose.scale = Math.min(1.0, Math.max(0.8, (halfFrustumW * 0.88) / 1.98));
      }

      figureGroup.position.set(heroPose.x, heroPose.y, 0);
      figureGroup.scale.setScalar(heroPose.scale);
    };
    updateFigureFraming(width, height);
    scene.add(figureGroup);

    const figRotYTo = gsap.quickTo(figureGroup.rotation, "y", {
      duration: 1.6,
      ease: "power3.out",
    });
    const figRotXTo = gsap.quickTo(figureGroup.rotation, "x", {
      duration: 1.6,
      ease: "power3.out",
    });

    const gl = renderer.getContext();
    const isWebGL2 = renderer.capabilities.isWebGL2;
    const supportsFloatFBO =
      isWebGL2 && Boolean(gl.getExtension("EXT_color_buffer_float"));
    const supportsHalfFloatFBO =
      isWebGL2 && Boolean(gl.getExtension("EXT_color_buffer_half_float"));
    const useGPGPU = supportsFloatFBO || supportsHalfFloatFBO;
    const fboType = supportsFloatFBO ? THREE.FloatType : THREE.HalfFloatType;

    const disposables: Array<{ dispose: () => void }> = [];

    let particlePoints: THREE.Points | null = null;
    let particleMaterial: THREE.ShaderMaterial | null = null;
    let simScene: THREE.Scene | null = null;
    let simCamera: THREE.OrthographicCamera | null = null;
    let simQuad: THREE.Mesh | null = null;
    let velSimMat: THREE.ShaderMaterial | null = null;
    let posSimMat: THREE.ShaderMaterial | null = null;
    let posRTs: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget] | null = null;
    let velRTs: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget] | null = null;
    let pingPong = 0;

    // All 4 GPU morph target textures: [0=Hero, 1=Cloud+AWS, 2=Cloud+BACKEND, 3=Cloud+WEB DESIGN]
    let morphTextures: THREE.DataTexture[] = [];

    const makeFloatDataTex = (buf: Float32Array) => {
      const tex = new THREE.DataTexture(
        buf,
        texSize,
        texSize,
        THREE.RGBAFormat,
        THREE.FloatType,
      );
      tex.needsUpdate = true;
      tex.minFilter = THREE.NearestFilter;
      tex.magFilter = THREE.NearestFilter;
      disposables.push(tex);
      return tex;
    };

    const mountMorphableFigure = (sampled: SampledFigureData) => {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(sampled.directPositions, 3),
      );
      geometry.setAttribute(
        "aNormalMeta",
        new THREE.BufferAttribute(sampled.normalMeta, 4),
      );
      geometry.setAttribute(
        "aGrainMeta",
        new THREE.BufferAttribute(sampled.grainMeta, 4),
      );

      if (useGPGPU) {
        geometry.setAttribute(
          "aRefUv",
          new THREE.BufferAttribute(sampled.uvCoords, 2),
        );

        const cloudTargets = buildCloudShowcaseMorphTargets(texSize);
        const heroTex = makeFloatDataTex(sampled.homePositions);
        const awsTex = makeFloatDataTex(cloudTargets.aws);
        const backendTex = makeFloatDataTex(cloudTargets.backend);
        const webDesignTex = makeFloatDataTex(cloudTargets.webDesign);
        morphTextures = [heroTex, awsTex, backendTex, webDesignTex];

        const grainTex = makeFloatDataTex(sampled.grainMeta);
        const initVelTex = makeFloatDataTex(new Float32Array(sampled.count * 4));

        const rtOptions: THREE.RenderTargetOptions = {
          minFilter: THREE.NearestFilter,
          magFilter: THREE.NearestFilter,
          format: THREE.RGBAFormat,
          type: fboType,
          depthBuffer: false,
          stencilBuffer: false,
          wrapS: THREE.ClampToEdgeWrapping,
          wrapT: THREE.ClampToEdgeWrapping,
        };

        posRTs = [
          new THREE.WebGLRenderTarget(texSize, texSize, rtOptions),
          new THREE.WebGLRenderTarget(texSize, texSize, rtOptions),
        ];
        velRTs = [
          new THREE.WebGLRenderTarget(texSize, texSize, rtOptions),
          new THREE.WebGLRenderTarget(texSize, texSize, rtOptions),
        ];

        simScene = new THREE.Scene();
        simCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        const quadGeo = new THREE.PlaneGeometry(2, 2);
        disposables.push(quadGeo);
        simQuad = new THREE.Mesh(quadGeo);
        simScene.add(simQuad);

        const copyMat = new THREE.ShaderMaterial({
          vertexShader: simPassthroughVertexShader,
          fragmentShader: /* glsl */ `
            precision highp float;
            varying vec2 vUv;
            uniform sampler2D uSrc;
            void main() { gl_FragColor = texture2D(uSrc, vUv); }
          `,
          uniforms: { uSrc: { value: heroTex } },
          depthTest: false,
          depthWrite: false,
        });

        simQuad.material = copyMat;
        renderer.setRenderTarget(posRTs[0]);
        renderer.render(simScene, simCamera);
        renderer.setRenderTarget(posRTs[1]);
        renderer.render(simScene, simCamera);

        copyMat.uniforms.uSrc.value = initVelTex;
        renderer.setRenderTarget(velRTs[0]);
        renderer.render(simScene, simCamera);
        renderer.setRenderTarget(velRTs[1]);
        renderer.render(simScene, simCamera);
        renderer.setRenderTarget(null);
        copyMat.dispose();

        velSimMat = new THREE.ShaderMaterial({
          vertexShader: simPassthroughVertexShader,
          fragmentShader: velocityFragmentShader,
          uniforms: {
            uPosTex: { value: posRTs[0].texture },
            uVelTex: { value: velRTs[0].texture },
            uTargetATex: { value: heroTex },
            uTargetBTex: { value: heroTex },
            uGrainTex: { value: grainTex },
            uMorphMix: { value: 0 },
            uMorphPulse: { value: 0 },
            uCloudBlend: { value: 0 },
            uTime: { value: 0 },
            uDelta: { value: 0.016 },
            uMouseWorld: { value: new THREE.Vector3(99, 99, 0) },
            uMouseVel: { value: new THREE.Vector3(0, 0, 0) },
            uMouseActive: { value: 0 },
            uReducedMotion: { value: prefersReducedMotion ? 1.0 : 0.0 },
          },
          depthTest: false,
          depthWrite: false,
        });

        posSimMat = new THREE.ShaderMaterial({
          vertexShader: simPassthroughVertexShader,
          fragmentShader: positionFragmentShader,
          uniforms: {
            uPosTex: { value: posRTs[0].texture },
            uVelTex: { value: velRTs[0].texture },
            uDelta: { value: 0.016 },
          },
          depthTest: false,
          depthWrite: false,
        });

        particleMaterial = new THREE.ShaderMaterial({
          vertexShader: particleVertexShader,
          fragmentShader: particleFragmentShader,
          transparent: true,
          depthWrite: false,
          depthTest: false,
          blending: THREE.NormalBlending,
          uniforms: {
            uPosTex: { value: posRTs[0].texture },
            uVelTex: { value: velRTs[0].texture },
            uTargetATex: { value: heroTex },
            uTargetBTex: { value: heroTex },
            uMorphMix: { value: 0 },
            uCloudBlend: { value: 0 },
            uPixelRatio: { value: dpr },
            uViewportHeight: { value: height },
            uTime: { value: 0 },
          },
        });
      } else {
        geometry.setAttribute(
          "aHomePos",
          new THREE.BufferAttribute(sampled.homePositions, 4),
        );
        particleMaterial = new THREE.ShaderMaterial({
          vertexShader: particleFallbackVertexShader,
          fragmentShader: particleFragmentShader,
          transparent: true,
          depthWrite: false,
          depthTest: false,
          blending: THREE.NormalBlending,
          uniforms: {
            uPixelRatio: { value: dpr },
            uViewportHeight: { value: height },
            uTime: { value: 0 },
            uMouseWorld: { value: new THREE.Vector3(99, 99, 0) },
            uMouseVel: { value: new THREE.Vector3(0, 0, 0) },
            uMouseActive: { value: 0 },
            uReducedMotion: { value: prefersReducedMotion ? 1.0 : 0.0 },
          },
        });
      }

      particlePoints = new THREE.Points(geometry, particleMaterial);
      particlePoints.frustumCulled = false;
      particlePoints.renderOrder = 6;
      figureGroup.add(particlePoints);
    };

    mountMorphableFigure(buildDetailedSculptedFigure(texSize));

    // Refresh cloud wordmark textures in-place once Space Grotesk finishes loading (well before t=4.2s)
    let fontsCancelled = false;
    if (useGPGPU && typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (fontsCancelled || morphTextures.length < 4) return;
        const fresh = buildCloudShowcaseMorphTargets(texSize);
        const updates: Array<[number, Float32Array]> = [
          [1, fresh.aws],
          [2, fresh.backend],
          [3, fresh.webDesign],
        ];
        for (const [idx, buf] of updates) {
          const tex = morphTextures[idx];
          if (tex?.image?.data) {
            (tex.image.data as Float32Array).set(buf);
            tex.needsUpdate = true;
          }
        }
      });
    }

    // Cursor tracking & 3D projection
    const pointerNdc = new THREE.Vector2(0, 0);
    const smoothPointerNdc = new THREE.Vector2(0, 0);
    const prevPointerNdc = new THREE.Vector2(0, 0);
    const pointerVelNdc = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    const figurePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const worldHit = new THREE.Vector3(99, 99, 0);
    const localHit = new THREE.Vector3(99, 99, 0);
    const prevLocalHit = new THREE.Vector3(99, 99, 0);
    const localVel = new THREE.Vector3(0, 0, 0);

    let pointerActive = false;
    let pointerActiveSmooth = 0;

    const handlePointer = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        pointerActive = false;
        return;
      }

      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((clientY - rect.top) / rect.height) * 2 - 1);
      pointerNdc.set(nx, ny);
      pointerActive = true;

      if (!prefersReducedMotion) {
        camXTo(nx * 0.22);
        camYTo(0.04 + ny * 0.13);

        figRotYTo(nx * 0.16);
        figRotXTo(-ny * 0.07);

        for (const ctrl of cloudParallaxControllers) {
          ctrl.xTo(-nx * ctrl.cfg.parallaxX);
          ctrl.yTo(-ny * ctrl.cfg.parallaxY);
          ctrl.zTo(ctrl.cfg.z + nx * ctrl.cfg.parallaxZ);
          ctrl.rotTo(nx * ctrl.cfg.rotZ);
        }
      }
    };

    const onMouseMove = (event: MouseEvent) => {
      handlePointer(event.clientX, event.clientY);
    };

    const onTouchMove = (event: TouchEvent) => {
      if (event.touches.length > 0) {
        const t = event.touches[0];
        handlePointer(t.clientX, t.clientY);
      }
    };

    const onPointerLeave = () => {
      pointerActive = false;
      if (!prefersReducedMotion) {
        camXTo(0);
        camYTo(0.04);
        figRotYTo(0);
        figRotXTo(0);
        for (const ctrl of cloudParallaxControllers) {
          ctrl.xTo(0);
          ctrl.yTo(0);
          ctrl.zTo(ctrl.cfg.z);
          ctrl.rotTo(0);
        }
      }
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    const onResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      dpr = getCappedDpr();

      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      updateFigureFraming(width, height);

      for (const mat of cloudMaterials) {
        mat.uniforms.uResolution.value.set(width, height);
      }
      if (particleMaterial) {
        particleMaterial.uniforms.uPixelRatio.value = dpr;
        particleMaterial.uniforms.uViewportHeight.value = height;
      }
    };
    window.addEventListener("resize", onResize);

    let isHeroVisible = true;
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        isHeroVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    visibilityObserver.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    // Evaluates current morphogenesis state (Hero -> Cloud[AWS 2s -> BACKEND 2s -> WEB DESIGN 2s] -> Hero)
    const evaluateMorphCycle = (timeSec: number) => {
      if (prefersReducedMotion || morphTextures.length < 4) {
        return {
          idxA: 0,
          idxB: 0,
          mix: 0,
          cloudBlend: 0,
          pulse: 0,
        };
      }

      const t = timeSec % CYCLE_DURATION;

      // 0.0 -> 4.5s: Hold Hero Character at center
      if (t < 4.5) {
        return { idxA: 0, idxB: 0, mix: 0, cloudBlend: 0, pulse: 0 };
      }
      // 4.5 -> 5.8s: Hero morphs & glides to Right-Side Dense Cloud + "AWS"
      if (t < 5.8) {
        const m = smoothstep(4.5, 5.8, t);
        return {
          idxA: 0,
          idxB: 1,
          mix: m,
          cloudBlend: m,
          pulse: Math.sin(m * Math.PI),
        };
      }
      // 5.8 -> 9.3s: Hold Right-Side Dense Cloud + "AWS" (3.5s)
      if (t < 9.3) {
        return { idxA: 1, idxB: 1, mix: 0, cloudBlend: 1, pulse: 0 };
      }
      // 9.3 -> 10.2s: Morph "AWS" -> "BACKEND" inside Dense Cloud
      if (t < 10.2) {
        const m = smoothstep(9.3, 10.2, t);
        return {
          idxA: 1,
          idxB: 2,
          mix: m,
          cloudBlend: 1,
          pulse: Math.sin(m * Math.PI) * 0.72,
        };
      }
      // 10.2 -> 13.7s: Hold Right-Side Dense Cloud + "BACKEND" (3.5s)
      if (t < 13.7) {
        return { idxA: 2, idxB: 2, mix: 0, cloudBlend: 1, pulse: 0 };
      }
      // 13.7 -> 14.6s: Morph "BACKEND" -> "WEB DESIGN" inside Dense Cloud
      if (t < 14.6) {
        const m = smoothstep(13.7, 14.6, t);
        return {
          idxA: 2,
          idxB: 3,
          mix: m,
          cloudBlend: 1,
          pulse: Math.sin(m * Math.PI) * 0.72,
        };
      }
      // 14.6 -> 18.1s: Hold Right-Side Dense Cloud + "WEB DESIGN" (3.5s)
      if (t < 18.1) {
        return { idxA: 3, idxB: 3, mix: 0, cloudBlend: 1, pulse: 0 };
      }
      // 18.1 -> 19.6s: Morph & glide back Right-Side Cloud -> Hero Character at center
      if (t < 19.6) {
        const m = smoothstep(18.1, 19.6, t);
        return {
          idxA: 3,
          idxB: 0,
          mix: m,
          cloudBlend: 1 - m,
          pulse: Math.sin(m * Math.PI),
        };
      }
      // 19.6 -> 20.4s: Rest as Hero Character
      return { idxA: 0, idxB: 0, mix: 0, cloudBlend: 0, pulse: 0 };
    };

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);

      if (document.hidden || !isHeroVisible) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.033, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      smoothPointerNdc.lerp(pointerNdc, 0.14);
      pointerVelNdc
        .subVectors(smoothPointerNdc, prevPointerNdc)
        .divideScalar(dt);
      prevPointerNdc.copy(smoothPointerNdc);
      const cursorSpeed = Math.min(pointerVelNdc.length(), 4.0);

      pointerActiveSmooth +=
        ((pointerActive ? 1 : 0) - pointerActiveSmooth) * 0.12;

      if (pointerActiveSmooth > 0.01) {
        raycaster.setFromCamera(smoothPointerNdc, camera);
        if (raycaster.ray.intersectPlane(figurePlane, worldHit)) {
          localHit.copy(worldHit);
          figureGroup.worldToLocal(localHit);
          if (prevLocalHit.x > 50) {
            prevLocalHit.copy(localHit);
          }
          localVel.subVectors(localHit, prevLocalHit).divideScalar(dt);
          if (localVel.length() > 14) {
            localVel.setLength(14);
          }
          prevLocalHit.copy(localHit);
        }
      } else {
        localVel.multiplyScalar(0.85);
        prevLocalHit.set(99, 99, 0);
      }

      for (const mat of cloudMaterials) {
        mat.uniforms.uTime.value = elapsed;
        mat.uniforms.uCursorNdc.value.copy(smoothPointerNdc);
        mat.uniforms.uCursorVel.value.copy(pointerVelNdc).multiplyScalar(0.06);
        mat.uniforms.uCursorSpeed.value = cursorSpeed * pointerActiveSmooth;
      }

      const morph = evaluateMorphCycle(elapsed);

      // Smoothly glide figureGroup from Hero's original center position -> Right-Side Cloud Showcase & back
      figureGroup.position.x = THREE.MathUtils.lerp(
        heroPose.x,
        cloudPose.x,
        morph.cloudBlend,
      );
      figureGroup.position.y = THREE.MathUtils.lerp(
        heroPose.y,
        cloudPose.y,
        morph.cloudBlend,
      );
      figureGroup.scale.setScalar(
        THREE.MathUtils.lerp(heroPose.scale, cloudPose.scale, morph.cloudBlend),
      );

      // Gentle idle sway (slightly steadier when displaying crisp cloud typography)
      if (!prefersReducedMotion && !pointerActive) {
        const swayAmp = THREE.MathUtils.lerp(0.07, 0.025, morph.cloudBlend);
        figureGroup.rotation.y = Math.sin(elapsed * 0.28) * swayAmp;
      }

      if (
        useGPGPU &&
        simScene &&
        simCamera &&
        simQuad &&
        velSimMat &&
        posSimMat &&
        posRTs &&
        velRTs &&
        particleMaterial &&
        morphTextures.length === 4
      ) {
        const readIdx = pingPong;
        const writeIdx = 1 - pingPong;
        const texA = morphTextures[morph.idxA];
        const texB = morphTextures[morph.idxB];

        velSimMat.uniforms.uPosTex.value = posRTs[readIdx].texture;
        velSimMat.uniforms.uVelTex.value = velRTs[readIdx].texture;
        velSimMat.uniforms.uTargetATex.value = texA;
        velSimMat.uniforms.uTargetBTex.value = texB;
        velSimMat.uniforms.uMorphMix.value = morph.mix;
        velSimMat.uniforms.uMorphPulse.value = morph.pulse;
        velSimMat.uniforms.uCloudBlend.value = morph.cloudBlend;
        velSimMat.uniforms.uTime.value = elapsed;
        velSimMat.uniforms.uDelta.value = dt;
        velSimMat.uniforms.uMouseWorld.value.copy(localHit);
        velSimMat.uniforms.uMouseVel.value.copy(localVel);
        velSimMat.uniforms.uMouseActive.value = pointerActive ? 1.0 : 0.0;

        simQuad.material = velSimMat;
        renderer.setRenderTarget(velRTs[writeIdx]);
        renderer.render(simScene, simCamera);

        posSimMat.uniforms.uPosTex.value = posRTs[readIdx].texture;
        posSimMat.uniforms.uVelTex.value = velRTs[writeIdx].texture;
        posSimMat.uniforms.uDelta.value = dt;

        simQuad.material = posSimMat;
        renderer.setRenderTarget(posRTs[writeIdx]);
        renderer.render(simScene, simCamera);

        renderer.setRenderTarget(null);

        particleMaterial.uniforms.uPosTex.value = posRTs[writeIdx].texture;
        particleMaterial.uniforms.uVelTex.value = velRTs[writeIdx].texture;
        particleMaterial.uniforms.uTargetATex.value = texA;
        particleMaterial.uniforms.uTargetBTex.value = texB;
        particleMaterial.uniforms.uMorphMix.value = morph.mix;
        particleMaterial.uniforms.uCloudBlend.value = morph.cloudBlend;
        particleMaterial.uniforms.uTime.value = elapsed;

        pingPong = writeIdx;
      } else if (particleMaterial) {
        particleMaterial.uniforms.uTime.value = elapsed;
        particleMaterial.uniforms.uMouseWorld.value.copy(localHit);
        particleMaterial.uniforms.uMouseVel.value.copy(localVel);
        particleMaterial.uniforms.uMouseActive.value = pointerActive ? 1.0 : 0.0;
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      fontsCancelled = true;
      window.cancelAnimationFrame(rafId);
      visibilityObserver.disconnect();
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("resize", onResize);

      gsap.killTweensOf(camera.position);
      gsap.killTweensOf(figureGroup.rotation);
      for (const ctrl of cloudParallaxControllers) {
        gsap.killTweensOf(ctrl.mesh.position);
        gsap.killTweensOf(ctrl.mesh.rotation);
      }

      cloudTexture.dispose();
      for (const geo of cloudGeometries) geo.dispose();
      for (const mat of cloudMaterials) mat.dispose();
      if (particlePoints) particlePoints.geometry.dispose();
      if (particleMaterial) particleMaterial.dispose();
      if (velSimMat) velSimMat.dispose();
      if (posSimMat) posSimMat.dispose();
      if (posRTs) {
        posRTs[0].dispose();
        posRTs[1].dispose();
      }
      if (velRTs) {
        velRTs[0].dispose();
        velRTs[1].dispose();
      }
      for (const d of disposables) d.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full overflow-hidden bg-studio-black"
    />
  );
}
