// Small Three.js engine shared by every IT OLYMP lab: orbit camera, picking, highlighting, reset.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export type Tri = { kz: string; ru: string; en: string };
export interface LabPart { id: string; name: Tri; info: Tri; color?: string }

export interface BuildResult {
  root: THREE.Object3D;
  /** every mesh that belongs to a selectable part */
  parts: Record<string, THREE.Mesh[]>;
  /** called every frame with elapsed seconds */
  update?: (t: number, dt: number) => void;
  dispose?: () => void;
}

export interface LabController {
  select(id: string | null): void;
  resetCamera(): void;
  setVisible(id: string, visible: boolean): void;
  zoom(factor: number): void;
  setAutoRotate(on: boolean): void;
  readonly built: BuildResult;
  rebuild(build: () => BuildResult): void;
  dispose(): void;
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}

/** Standard material for a part; each part gets its own material so it can glow on its own. */
export function mat(color: string, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...opts });
}

export function tag(mesh: THREE.Mesh, part: string, parts: Record<string, THREE.Mesh[]>) {
  mesh.userData.part = part;
  (parts[part] ??= []).push(mesh);
  return mesh;
}

export function createLab(container: HTMLElement, opts: {
  build: () => BuildResult;
  camera: [number, number, number];
  target?: [number, number, number];
  background?: string;
  onSelect: (id: string | null) => void;
  autoRotate?: boolean;
}): LabController {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);
  renderer.domElement.style.touchAction = 'none';
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  if (opts.background) scene.background = new THREE.Color(opts.background);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 200);
  const target = new THREE.Vector3(...(opts.target ?? [0, 0, 0]));
  camera.position.set(...opts.camera);

  scene.add(new THREE.HemisphereLight('#ffffff', '#c9c2ee', 1.6));
  const key = new THREE.DirectionalLight('#ffffff', 1.8); key.position.set(4, 6, 5); scene.add(key);
  const rim = new THREE.DirectionalLight('#b8f0ff', 0.7); rim.position.set(-5, 2, -4); scene.add(rim);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 0.6;
  controls.maxDistance = 40;
  controls.autoRotate = !!opts.autoRotate;
  controls.autoRotateSpeed = 0.8;
  controls.update();

  let built = opts.build();
  scene.add(built.root);
  let selected: string | null = null;

  const glow = new THREE.Color('#FFB84D');
  function paint() {
    for (const [id, meshes] of Object.entries(built.parts)) {
      for (const m of meshes) {
        const ms = (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshStandardMaterial[];
        for (const material of ms) {
          if (!('emissive' in material)) continue;
          material.userData.baseOpacity ??= material.opacity;
          material.userData.baseTransparent ??= material.transparent;
          const on = selected === id;
          material.emissive.copy(on ? glow : new THREE.Color('#000000'));
          material.emissiveIntensity = on ? 0.55 : 0;
          const dim = selected && !on;
          material.transparent = dim ? true : material.userData.baseTransparent;
          material.opacity = dim ? Math.min(material.userData.baseOpacity, 0.28) : material.userData.baseOpacity;
          material.needsUpdate = true;
        }
      }
    }
  }

  // ---- picking (click/tap, ignoring drags)
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let down: { x: number; y: number } | null = null;
  const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; controls.autoRotate = false; };
  const onUp = (e: PointerEvent) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { down = null; return; }
    down = null;
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const pickable = Object.values(built.parts).flat().filter((m) => m.visible && isShown(m));
    const hit = ray.intersectObjects(pickable, false)[0];
    const id = (hit?.object.userData.part as string | undefined) ?? null;
    selected = id === selected ? null : id;
    paint();
    opts.onSelect(selected);
  };
  function isShown(o: THREE.Object3D): boolean {
    for (let x: THREE.Object3D | null = o; x; x = x.parent) if (!x.visible) return false;
    return true;
  }
  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointerup', onUp);

  // ---- sizing
  const resize = () => {
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize); ro.observe(container); resize();

  // ---- loop (paused while the tab is hidden or the canvas is off-screen)
  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(container);
  const clock = new THREE.Clock();
  let raf = 0;
  const loop = () => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!visible || document.hidden) return;
    controls.update();
    built.update?.(clock.elapsedTime, dt);
    renderer.render(scene, camera);
  };
  loop();

  function disposeBuilt() {
    built.dispose?.();
    scene.remove(built.root);
    built.root.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
      const mm = m.material as THREE.Material | THREE.Material[] | undefined;
      (Array.isArray(mm) ? mm : mm ? [mm] : []).forEach((x) => x.dispose());
    });
  }

  return {
    select(id) { selected = id; paint(); },
    resetCamera() {
      camera.position.set(...opts.camera);
      controls.target.copy(target);
      controls.update();
    },
    setVisible(id, v) { built.parts[id]?.forEach((m) => { m.visible = v; }); },
    zoom(f) {
      const d = camera.position.clone().sub(controls.target).multiplyScalar(f);
      const len = Math.min(controls.maxDistance, Math.max(controls.minDistance, d.length()));
      camera.position.copy(controls.target).add(d.setLength(len)); controls.update();
    },
    setAutoRotate(on) { controls.autoRotate = on; },
    get built() { return built; },
    rebuild(build) { disposeBuilt(); built = build(); scene.add(built.root); selected = null; paint(); },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      controls.dispose();
      disposeBuilt();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

// ---------------------------------------------------------------- geometry helpers
/** deterministic pseudo-random numbers, so models look the same on every load */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

/** bumpy sphere (organelles, brain lobes …) */
export function bumpy(geo: THREE.BufferGeometry, amount: number, freq = 6, seed = 1) {
  const p = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const o = seed * 1.7;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * freq + o) * Math.sin(v.y * freq * 1.3 + o * 2) * Math.sin(v.z * freq * 0.9 + o * 3)
      + 0.5 * Math.sin(v.x * freq * 2.3 + v.y * freq * 1.7);
    v.multiplyScalar(1 + n * amount);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function tube(points: [number, number, number][], radius: number, segs = 64) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return { geo: new THREE.TubeGeometry(curve, segs, radius, 12, false), curve };
}

export function capsuleBetween(a: THREE.Vector3, b: THREE.Vector3, r: number, material: THREE.Material) {
  const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len - 2 * r), 6, 12), material);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return m;
}
