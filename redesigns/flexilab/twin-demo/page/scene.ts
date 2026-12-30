import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DURATION, RATE, robotPose, solveArm, type Pose, type TwinRun } from "@/lib/twin-sim";

export type StationId = "hall" | "dyno" | "robot" | "ai" | "pack";
type V3 = [number, number, number];

// The hall is modelled with z pointing up; three.js uses y.
const up = ([x, y, z]: V3) => new THREE.Vector3(x, z, -y);

const VIEWS: Record<StationId, { from: V3; at: V3 }> = {
  hall: { from: [-5.6, -8.6, 4.1], at: [0, 0.6, 0.9] },
  dyno: { from: [1.0, -2.7, 1.9], at: [2.2, 0.1, 0.85] },
  robot: { from: [-4.3, -2.6, 1.7], at: [-6.2, 0, 0.75] },
  ai: { from: [-0.3, -2.1, 1.75], at: [-1.95, 0, 0.6] },
  pack: { from: [5.2, -1.9, 1.95], at: [6.3, 0, 0.92] },
};

// Data lines from the server racks to each station.
const LINES: V3[][] = [[[0, 4.4, 2.25], [0, 3.5, 3.05], [-0.756, 3.02, 3.2], [-5.67, 3.02, 3.2], [-6.3, 2.9, 3.0], [-6.3, 2.86, 1.6], [-6.3, 2.7, 0.3], [-6.3, 2.3, 0.05], [-6.62, 1.6, 0.05], [-6.94, 0.06, 0.17]], [[0, 4.4, 2.25], [0, 3.5, 3.05], [-0.252, 3.02, 3.2], [-1.89, 3.02, 3.2], [-2.1, 2.9, 3.0], [-2.1, 2.86, 1.6], [-2.1, 2.7, 0.3], [-2.1, 2.3, 0.05], [-2.42, 1.6, 0.05], [-2.74, 0.06, 0.17]], [[0, 4.4, 2.25], [0, 3.5, 3.05], [0.264, 3.02, 3.2], [1.98, 3.02, 3.2], [2.2, 2.9, 3.0], [2.2, 2.86, 1.6], [2.2, 2.7, 0.3], [2.2, 2.3, 0.05], [2.3, 1.6, 0.05], [2.4, -0.46, 0.5]], [[0, 4.4, 2.25], [0, 3.5, 3.05], [0.768, 3.02, 3.2], [5.76, 3.02, 3.2], [6.4, 2.9, 3.0], [6.4, 2.86, 1.6], [6.4, 2.7, 0.3], [6.4, 2.3, 0.05], [6.675, 1.6, 0.05], [6.95, 0.35, 0.95]]];

export type Twin = { setTime(t: number): void; setRun(run: TwinRun): void; goTo(id: StationId): void; dispose(): void };

export const HOP = 0.6; // seconds the AI robot spends on each scenario it shows
export const scenarioAt = (t: number, count: number) => Math.min(count - 1, Math.floor(Math.floor(t / HOP) * HOP * 10));

function at(list: number[], t: number) {
  const f = Math.min(list.length - 1.001, Math.max(0, t * RATE));
  const i = Math.floor(f);
  return list[i] + (list[i + 1] - list[i]) * (f - i);
}

export async function createTwin(canvas: HTMLCanvasElement, first: TwinRun, calm: boolean): Promise<Twin> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0a0a0b");
  scene.fog = new THREE.Fog("#0a0a0b", 9, 24);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.3;

  const key = new THREE.DirectionalLight("#fff1e2", 1.7);
  key.position.set(-5, 9, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -11, right: 11, top: 8, bottom: -8, near: 1, far: 24 });
  key.shadow.normalBias = 0.03;
  const rim = new THREE.DirectionalLight("#cfe0ff", 1.5);
  rim.position.set(6, 5, -7);
  scene.add(key, rim);
  // A pool of light over each station, so the hall falls off into the dark between them.
  [-6.2, -2, 2.2, 6.4].forEach((x) => {
    const pool = new THREE.SpotLight("#fff6ec", 60, 9, 0.62, 0.9);
    pool.position.copy(up([x, -0.6, 4.6]));
    pool.target.position.copy(up([x, 0, 0]));
    scene.add(pool, pool.target);
  });

  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync("/twin/hall.glb");
  const root = gltf.scene;
  scene.add(root);
  const cells: THREE.MeshStandardMaterial[] = [];
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const m = o.material as THREE.MeshStandardMaterial;
    o.castShadow = !/floor|wall|lamp|data|mark/.test(m.name);
    o.receiveShadow = true;
    if (m.name === "wall") m.color.multiplyScalar(0.3);
    if (m.name === "floor") m.color.multiplyScalar(0.32);
    if (m.name === "data") {
      m.emissive.set("#e0321c");
      m.emissiveIntensity = 0.85;
    }
    if (m.name === "mark") m.color.multiplyScalar(0.5);
    // Compression merges identical materials, so every cell gets its own again to glow separately.
    const cell = /^pack_cell(\d+)$/.exec(o.name);
    if (cell) o.material = cells[Number(cell[1])] = m.clone();
  });
  const node = (name: string) => {
    const o = root.getObjectByName(name);
    if (!o) throw new Error(`The hall model has no part called ${name}`);
    return o;
  };
  const arm = (id: string) => [1, 2, 3, 4, 5, 6].map((j) => node(`${id}_J${j}`)).concat(node(`${id}_FL`), node(`${id}_FR`));
  const arms = { robot: arm("robot"), ai: arm("ai") };
  const rotor = node("dyno_rotor");
  const part = node("robot_part");
  const objects = [0, 1, 2, 3, 4, 5].map((i) => node(`ai_obj${i}`));
  const base = { robot: -6.65, ai: -2.45 };

  const pose = (id: "robot" | "ai", p: Pose) => {
    const [a, b, c, d, e, f, l, r] = arms[id];
    a.rotation.y = p[0];
    b.rotation.z = -p[1];
    c.rotation.z = -p[2];
    d.rotation.x = p[3];
    e.rotation.z = -p[4];
    f.rotation.y = p[5];
    l.position.z = 0.066 - 0.018 * p[6];
    r.position.z = -0.066 + 0.018 * p[6];
  };

  const curves = LINES.map((l) => new THREE.CatmullRomCurve3(l.map(up), false, "centripetal"));
  const beads = curves.flatMap((curve, i) =>
    [0, 0.33, 0.66].map((offset) => {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffb39f", toneMapped: false }));
      scene.add(mesh);
      return { mesh, curve, offset: offset + i * 0.11 };
    }),
  );

  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 60);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.07, minDistance: 0.8, maxDistance: 14, maxPolarAngle: 1.5, enablePan: false });

  let run = first;
  let time = 0;
  let move: { from: THREE.Vector3; to: THREE.Vector3; atFrom: THREE.Vector3; atTo: THREE.Vector3; u: number } | null = null;
  let view: StationId = "hall";
  // Narrow screens need more distance to fit the same machine.
  const place = (id: StationId) => {
    const target = up(VIEWS[id].at);
    const wide = id === "hall" ? 1.9 : 1.35;
    const back = Math.min(id === "hall" ? 1.35 : 2.1, Math.max(1, wide / camera.aspect));
    return { target, eye: up(VIEWS[id].from).sub(target).multiplyScalar(back).add(target) };
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // The panel covers the right side on wide screens, so the view is centred in what is left.
    if (window.innerWidth > 767) camera.setViewOffset(w, h, Math.min(300, w * 0.11), 0, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    if (!move) {
      const p = place(view);
      camera.position.copy(p.eye);
      controls.target.copy(p.target);
    }
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  controls.addEventListener("start", () => (move = null));

  const v = new THREE.Vector3();
  const pick = (n: number) => {
    const s = run.scenarios[Math.max(0, n)];
    return { x: 0.74 + s.x * 0.12, y: s.y * 0.3, turn: s.turn - 1.5 };
  };
  const update = () => {
    const t = time;
    pose("robot", robotPose(t));
    const u = t % 4;
    root.updateMatrixWorld();
    if (u >= 0.75 && u <= 2.95) {
      part.position.copy(arms.robot[5].localToWorld(v.set(0, -0.213, 0)));
      arms.robot[5].getWorldQuaternion(part.quaternion);
    } else {
      part.position.copy(up([base.robot + 0.72, u < 0.75 ? -0.42 : 0.46, 0.367]));
      part.quaternion.identity();
    }

    const n = scenarioAt(t, run.scenarios.length);
    const now = pick(n);
    const was = pick(scenarioAt(Math.max(0, t - HOP), run.scenarios.length));
    const k = 1 - (1 - Math.min(1, (t % HOP) / 0.35)) ** 3;
    const a = solveArm(was.x, was.y, 0.5, was.turn);
    const b = solveArm(now.x, now.y, 0.42, now.turn);
    pose("ai", a.map((q, i) => q + (b[i] - q) * k) as Pose);
    objects.forEach((o, i) => {
      if (i === 0) {
        o.position.copy(up([base.ai + now.x, now.y, 0.336]));
        o.rotation.y = now.turn;
        return;
      }
      const s = run.scenarios[(n * 7 + i * 31) % run.scenarios.length];
      const x = 0.77 + s.x * 0.26;
      let y = s.y * 0.52;
      if (Math.hypot(x - now.x, y - now.y) < 0.16) y = now.y + (y >= now.y ? 0.2 : -0.2);
      o.position.copy(up([base.ai + x, Math.max(-0.56, Math.min(0.56, y)), 0.337]));
      o.rotation.y = s.turn;
    });

    rotor.rotation.x = at(run.dyno.angle, t) / 38; // slowed down so the eye can follow it
    const temps = run.pack.temp[Math.min(run.pack.temp.length - 1, Math.floor(t * RATE))];
    cells.forEach((m, i) => {
      const h = Math.min(1, Math.max(0, (temps[i] - 37) / 9));
      m.emissive.set("#ff3a12");
      m.emissiveIntensity = 1.3 * h ** 1.8;
    });
    beads.forEach((bead) => bead.curve.getPointAt(1 - ((t / 3.2 + bead.offset) % 1), bead.mesh.position));
  };

  let last = 0;
  renderer.setAnimationLoop((ms: number) => {
    const dt = Math.min(0.05, (ms - last) / 1000);
    last = ms;
    if (move) {
      move.u = Math.min(1, move.u + dt / 1.1);
      const e = 1 - (1 - move.u) ** 4;
      camera.position.lerpVectors(move.from, move.to, e);
      camera.position.y += Math.sin(Math.PI * e) * 0.35;
      controls.target.lerpVectors(move.atFrom, move.atTo, e);
      if (move.u === 1) move = null;
    }
    controls.update();
    update();
    renderer.render(scene, camera);
  });

  return {
    setTime: (t) => (time = Math.min(DURATION - 0.001, Math.max(0, t))),
    setRun: (r) => (run = r),
    goTo(id) {
      view = id;
      const p = place(id);
      if (calm) {
        camera.position.copy(p.eye);
        controls.target.copy(p.target);
        return;
      }
      move = { from: camera.position.clone(), to: p.eye, atFrom: controls.target.clone(), atTo: p.target, u: 0 };
    },
    dispose() {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: THREE.Material) => m.dispose());
      });
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
