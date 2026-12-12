"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { tourSegments, tourSpin, type HeroScreen } from "@/lib/hero-screens";

// Phone dimensions in scene units.
const BODY_W = 1.5;
const BODY_H = 3.2;
const BODY_D = 0.12;
const BEVEL = 0.035;
const SCREEN_W = BODY_W - 0.12;
const SCREEN_H = BODY_H - 0.12;
const FRONT_Z = BODY_D / 2 + BEVEL;

// Timing of one screen, in seconds.
const HOLD_BEFORE_SCROLL = 1.4;
const HOLD_AFTER_SCROLL = 2;
const HOLD_STATIC = 4.5;
const SCROLL_SECONDS_PER_SCREEN = 3.4;
const FADE_SECONDS = 0.22;

function roundedRectShape(w: number, h: number, r: number) {
  const x = -w / 2;
  const y = -h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x + w, y + h - r);
  shape.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  shape.lineTo(x + r, y + h);
  shape.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + r);
  shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return shape;
}

/** Flat rounded rectangle whose UVs run 0..1 across its bounds. */
function roundedPlane(w: number, h: number, r: number) {
  const geometry = new THREE.ShapeGeometry(roundedRectShape(w, h, r), 24);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
  }
  uv.needsUpdate = true;
  return geometry;
}

function roundedSlab(w: number, h: number, r: number, depth: number, bevel: number) {
  const geometry = new THREE.ExtrudeGeometry(
    roundedRectShape(w - bevel * 2, h - bevel * 2, Math.max(r - bevel, 0.01)),
    {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 6,
      curveSegments: 24,
    }
  );
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

const smoothstep = (t: number) => t * t * (3 - 2 * t);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp01 = (t: number) => THREE.MathUtils.clamp(t, 0, 1);

/** Loads the screen textures one after another so the first shows quickly. */
function useScreenTextures(screens: HeroScreen[]) {
  const gl = useThree((state) => state.gl);
  const textures = useRef<(THREE.Texture | null)[]>([]);

  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    const loaded: THREE.Texture[] = [];
    textures.current = screens.map(() => null);

    (async () => {
      for (let i = 0; i < screens.length; i++) {
        try {
          const texture = await loader.loadAsync(screens[i].src);
          if (cancelled) {
            texture.dispose();
            return;
          }
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = gl.capabilities.getMaxAnisotropy();
          const image = texture.image as HTMLImageElement;
          // Fit the capture to the screen width; the rest is reached by scrolling.
          const visible = Math.min(1, (image.width / image.height) * (SCREEN_H / SCREEN_W));
          texture.repeat.set(1, visible);
          texture.offset.set(0, 1 - visible);
          loaded.push(texture);
          textures.current[i] = texture;
        } catch {
          // A missing screenshot is skipped; the phone keeps showing the others.
        }
      }
    })();

    return () => {
      cancelled = true;
      loaded.forEach((texture) => texture.dispose());
    };
  }, [screens, gl]);

  return textures;
}

interface PhoneProps {
  screens: HeroScreen[];
  index: number;
  onAdvance: () => void;
  reducedMotion: boolean;
  /** Scroll tour: 0 to 1 through the pinned hero. When set, scrolling drives the phone. */
  progress?: RefObject<number>;
}

function Phone({ screens, index, onAdvance, reducedMotion, progress }: PhoneProps) {
  const tour = Boolean(progress);
  const group = useRef<THREE.Group>(null);
  const screenMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const textures = useScreenTextures(screens);
  const viewportWidth = useThree((state) => state.viewport.width);
  const canvas = useThree((state) => state.gl.domElement);

  const bodyGeometry = useMemo(() => roundedSlab(BODY_W, BODY_H, 0.24, BODY_D, BEVEL), []);
  const bezelGeometry = useMemo(() => roundedPlane(BODY_W - 0.05, BODY_H - 0.05, 0.215), []);
  const cameraPlateGeometry = useMemo(() => roundedSlab(0.66, 0.66, 0.17, 0.02, 0.012), []);
  const screenGeometry = useMemo(() => roundedPlane(SCREEN_W, SCREEN_H, 0.18), []);

  const pointer = useRef({ x: 0, y: 0 });
  const anim = useRef({
    shown: -1,
    fade: 0,
    time: 0,
    advanced: false,
    intro: reducedMotion ? 1 : 0,
    clock: 0,
    p: 0,
    rotY: -1.8,
  });

  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reducedMotion]);

  useEffect(() => () => void (document.body.style.cursor = ""), []);

  // Starting pose for the entrance. Set once here rather than as props so a
  // re-render (when the screen changes) never snaps the phone back to it.
  useLayoutEffect(() => {
    const phone = group.current;
    if (!phone) return;
    phone.position.set(0, reducedMotion ? 0 : -2.4, 0);
    phone.rotation.set(0.1, reducedMotion ? -0.42 : -1.8, 0.06);
    anim.current.rotY = phone.rotation.y;
  }, [reducedMotion]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);
    const state = anim.current;
    const material = screenMaterial.current;
    const phone = group.current;
    if (!material || !phone) return;

    // --- Scroll tour: which screen, how far it has scrolled, how far the phone has turned ---
    let wanted = index;
    let tourScroll = 0;
    let spin = 0;
    let spinLift = 0;
    if (progress) {
      // Follow the page scroll with a little lag so wheel steps look continuous.
      state.p = THREE.MathUtils.damp(state.p, progress.current, 7, delta);
      const p = state.p;
      const segment =
        tourSegments.find((item) => p >= item.from && p < item.to) ?? tourSegments[tourSegments.length - 1];
      wanted = segment.screen;
      tourScroll = smoothstep(clamp01((p - segment.scrollFrom) / (segment.scrollTo - segment.scrollFrom)));
      const turn = clamp01((p - tourSpin.from) / (tourSpin.to - tourSpin.from));
      spin = smoothstep(turn) * Math.PI * 2;
      spinLift = Math.sin(turn * Math.PI);
    }

    // --- Screen content: fade between captures, scroll the tall ones ---
    const target = textures.current[wanted];
    if (state.shown !== wanted && target) {
      state.fade = Math.max(0, state.fade - delta / FADE_SECONDS);
      if (state.fade === 0) {
        material.map = target;
        material.needsUpdate = true;
        state.shown = wanted;
        state.time = 0;
        state.advanced = false;
      }
    } else if (state.shown === wanted) {
      state.fade = Math.min(1, state.fade + delta / FADE_SECONDS);
    }
    material.color.setScalar(state.fade);

    const map = material.map;
    if (map && state.shown === wanted) {
      const visible = map.repeat.y;
      const hidden = 1 - visible;
      if (tour) {
        map.offset.y = hidden * (1 - tourScroll);
      } else if (!reducedMotion && state.fade === 1) {
        const scrollSeconds = (hidden / visible) * SCROLL_SECONDS_PER_SCREEN;
        state.time += delta;
        const travelled =
          scrollSeconds > 0
            ? smoothstep(clamp01((state.time - HOLD_BEFORE_SCROLL) / scrollSeconds))
            : 0;
        map.offset.y = hidden * (1 - travelled);
        const total = Math.max(HOLD_STATIC, HOLD_BEFORE_SCROLL + scrollSeconds + HOLD_AFTER_SCROLL);
        if (state.time > total && !state.advanced) {
          state.advanced = true;
          onAdvance();
        }
      }
    }

    // --- Pose: entrance, idle float, cursor tilt, scroll turn ---
    state.clock += delta;
    state.intro = Math.min(1, state.intro + delta / 1.5);
    const intro = easeOutCubic(state.intro);
    const float = reducedMotion ? 0 : 1;
    // How far the scene has travelled above the middle of the window, in
    // window heights. Zero until the phone is centred, so on small screens
    // (where it starts below the fold) it only turns once it has been seen.
    const rect = canvas.getBoundingClientRect();
    const scroll =
      THREE.MathUtils.clamp(
        (window.innerHeight / 2 - (rect.top + rect.height / 2)) / Math.max(window.innerHeight, 1),
        0,
        1.2
      ) * float;
    const t = state.clock;

    const rotY = -0.42 + pointer.current.x * 0.26 + scroll * 1.15 - (1 - intro) * 1.4;
    const rotX = 0.1 + pointer.current.y * 0.14 + scroll * 0.25;
    const rotZ = 0.06 + Math.sin(t * 0.55) * 0.018 * float;
    const posY = Math.sin(t * 0.9) * 0.07 * float + scroll * 1.1 - (1 - intro) * 2.4;

    const damping = state.intro < 1 ? 12 : 5;
    // The turn is added on top undamped, so the app changes exactly when the back faces the camera.
    state.rotY = THREE.MathUtils.damp(state.rotY, rotY, damping, delta);
    phone.rotation.y = state.rotY + spin;
    phone.rotation.x = THREE.MathUtils.damp(phone.rotation.x, rotX, damping, delta);
    phone.rotation.z = THREE.MathUtils.damp(phone.rotation.z, rotZ, damping, delta);
    phone.position.y = THREE.MathUtils.damp(phone.position.y, posY, damping, delta);
    phone.position.z = spinLift * 0.9;
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onAdvance();
  };

  // Keep the whole phone inside narrow canvases (phones in portrait).
  const scale = Math.min(1.2, viewportWidth / 2.3);

  return (
    <group
      ref={group}
      scale={scale}
      onClick={tour ? undefined : handleClick}
      onPointerOver={tour ? undefined : () => (document.body.style.cursor = "pointer")}
      onPointerOut={tour ? undefined : () => (document.body.style.cursor = "")}
    >
      {/* Titanium frame and back */}
      <mesh geometry={bodyGeometry}>
        <meshStandardMaterial color="#8d93a3" metalness={1} roughness={0.32} envMapIntensity={1.25} />
      </mesh>

      {/* Side buttons */}
      <mesh position={[BODY_W / 2 + 0.008, 0.55, 0]}>
        <boxGeometry args={[0.03, 0.46, 0.07]} />
        <meshStandardMaterial color="#9aa0b0" metalness={1} roughness={0.35} envMapIntensity={1.25} />
      </mesh>
      <mesh position={[-BODY_W / 2 - 0.008, 0.82, 0]}>
        <boxGeometry args={[0.03, 0.24, 0.07]} />
        <meshStandardMaterial color="#9aa0b0" metalness={1} roughness={0.35} envMapIntensity={1.25} />
      </mesh>
      <mesh position={[-BODY_W / 2 - 0.008, 0.46, 0]}>
        <boxGeometry args={[0.03, 0.24, 0.07]} />
        <meshStandardMaterial color="#9aa0b0" metalness={1} roughness={0.35} envMapIntensity={1.25} />
      </mesh>

      {/* Camera module on the back, seen while the phone turns */}
      <group position={[0.32, 1.12, -FRONT_Z]} rotation={[0, Math.PI, 0]}>
        <mesh geometry={cameraPlateGeometry} position={[0, 0, 0.01]}>
          <meshStandardMaterial color="#7d8394" metalness={1} roughness={0.38} envMapIntensity={1.25} />
        </mesh>
        {[
          [-0.15, 0.15],
          [0.15, 0.15],
          [-0.15, -0.15],
        ].map(([x, y]) => (
          <group key={`${x}:${y}`} position={[x, y, 0.035]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.115, 0.115, 0.04, 40]} />
              <meshStandardMaterial color="#b3b9c9" metalness={1} roughness={0.25} envMapIntensity={1.3} />
            </mesh>
            <mesh position={[0, 0.012, 0]}>
              <cylinderGeometry args={[0.085, 0.085, 0.04, 40]} />
              <meshStandardMaterial color="#05060a" metalness={0.6} roughness={0.12} envMapIntensity={1.6} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Black glass bezel */}
      <mesh geometry={bezelGeometry} position={[0, 0, FRONT_Z + 0.001]}>
        <meshStandardMaterial color="#020203" metalness={0.4} roughness={0.2} />
      </mesh>

      {/* The app screen */}
      <mesh geometry={screenGeometry} position={[0, 0, FRONT_Z + 0.003]}>
        <meshBasicMaterial ref={screenMaterial} color="#000000" toneMapped={false} />
      </mesh>

      {/* Glass sheen: adds only the reflections on top of the screen */}
      <mesh geometry={bezelGeometry} position={[0, 0, FRONT_Z + 0.005]}>
        <meshStandardMaterial
          color="#000000"
          metalness={1}
          roughness={0.3}
          envMapIntensity={0.35}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export interface PhoneSceneProps {
  screens: HeroScreen[];
  index: number;
  onAdvance: () => void;
  /** Pause rendering while the hero is off screen. */
  active: boolean;
  reducedMotion: boolean;
  /** Scroll tour progress, 0 to 1. Leave out for the self-playing phone. */
  progress?: RefObject<number>;
}

export default function PhoneScene({
  screens,
  index,
  onAdvance,
  active,
  reducedMotion,
  progress,
}: PhoneSceneProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: 28, position: [0, 0, 10] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={active ? "always" : "never"}
      aria-hidden
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 4, 6]} intensity={1.4} color="#cfdcff" />
      <pointLight position={[-3.5, -2.5, 2.5]} intensity={26} color="#ff9a4a" />

      <Phone
        screens={screens}
        index={index}
        onAdvance={onAdvance}
        reducedMotion={reducedMotion}
        progress={progress}
      />

      {/* Reflections that match the backdrop: cool dusk sky above, warm horizon below */}
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.4} color="#a9b8ff" position={[5, 4, 4]} scale={[7, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={3} color="#ff9440" position={[-5, -3, 3]} scale={[9, 2.5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.6} color="#dfe6ff" position={[7, 0, -1]} scale={[2, 9, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.2} color="#6f7fd6" position={[-7, 1, -1]} scale={[2, 9, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1} color="#3a4fb8" position={[0, 7, -3]} scale={[14, 6, 1]} target={[0, 0, 0]} />
      </Environment>
    </Canvas>
  );
}
