/**
 * Afterwave digital twin: small, deterministic physics models for the four stations in the
 * test hall. The same code drives the film and the interactive page, so every number shown
 * is computed here and none of it is customer data.
 */

export const DURATION = 24; // seconds, then the run repeats
export const RATE = 60; // stored samples per second

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/* ---------- 1. Powertrain bench: motor, torque flange, load machine ---------- */

export type Dyno = { rpm: number[]; torque: number[]; current: number[]; temp: number[]; angle: number[]; setpoint: number[] };

function simulateDyno(): Dyno {
  const out: Dyno = { rpm: [], torque: [], current: [], temp: [], angle: [], setpoint: [] };
  const J = 0.05; // kg m2, both rotors
  const Kt = 0.42; // Nm/A
  const R = 0.05; // ohm
  const B = 0.004; // Nm s/rad
  const steps = [1500, 3000, 4500, 6000, 4500, 2000];
  const loads = [40, 80, 120, 150, 90, 30];
  const dt = 1 / (RATE * 20);
  let w = 0, integral = 0, load = 0, temp = 24, angle = 0;
  for (let k = 0; k < DURATION * RATE * 20; k++) {
    const t = k * dt;
    const i = Math.min(steps.length - 1, Math.floor(t / 4));
    const target = (steps[i] * 2 * Math.PI) / 60;
    load += ((w > 5 ? loads[i] : 0) - load) * dt * 2.5;
    const err = target - w;
    const wanted = 3.2 * err + 9 * integral;
    const amps = clamp(wanted / Kt, -620, 620);
    if (Math.abs(wanted / Kt) < 620) integral += err * dt;
    w += ((Kt * amps - load - B * w) / J) * dt;
    angle += w * dt;
    temp += ((amps * amps * R + 0.002 * w * w - (temp - 24) / 0.045) / 5200) * dt;
    if (k % 20 === 0) {
      out.rpm.push((w * 60) / (2 * Math.PI));
      out.torque.push(load);
      out.current.push(amps);
      out.temp.push(temp);
      out.angle.push(angle);
      out.setpoint.push(steps[i]);
    }
  }
  return out;
}

/* ---------- 2. Robot: pick and place, with a bearing wearing in joint 3 ---------- */

export const ARM = { base: 0.62, upper: 0.66, fore: 0.62, tool: 0.3 };
export type Pose = [number, number, number, number, number, number, number]; // six joints and gripper

/** Joint angles that put the tool at (x, y, z) pointing straight down. Angles are in radians. */
export function solveArm(x: number, y: number, z: number, roll = 0, grip = 0): Pose {
  const yaw = Math.atan2(y, x);
  const r = Math.hypot(x, y);
  const h = z + ARM.tool - ARM.base;
  const d = clamp(Math.hypot(r, h), 0.2, ARM.upper + ARM.fore - 0.001);
  const a = Math.acos(clamp((ARM.upper ** 2 + d * d - ARM.fore ** 2) / (2 * ARM.upper * d), -1, 1));
  const b = Math.acos(clamp((ARM.upper ** 2 + ARM.fore ** 2 - d * d) / (2 * ARM.upper * ARM.fore), -1, 1));
  const shoulder = Math.PI / 2 - (Math.atan2(h, r) + a); // tilt of the upper arm from vertical
  const elbow = Math.PI / 2 - b; // tilt of the forearm from square to the upper arm
  return [yaw, shoulder, elbow, 0, -(shoulder + elbow), roll, grip];
}

const PATH: [number, Pose][] = [
  [0, solveArm(0.72, -0.42, 0.72)],
  [0.6, solveArm(0.72, -0.42, 0.37, 0.4)],
  [0.8, solveArm(0.72, -0.42, 0.37, 0.4, 1)],
  [1.4, solveArm(0.7, -0.3, 0.85, 0.4, 1)],
  [2.2, solveArm(0.66, 0.46, 0.85, -0.8, 1)],
  [2.8, solveArm(0.72, 0.46, 0.37, -0.8, 1)],
  [3, solveArm(0.72, 0.46, 0.37, -0.8)],
  [3.4, solveArm(0.66, 0.4, 0.85, -0.4)],
  [4, solveArm(0.72, -0.42, 0.72)],
];

export function robotPose(t: number): Pose {
  const u = ((t % 4) + 4) % 4;
  const i = Math.max(0, PATH.findIndex(([, ], k) => k + 1 < PATH.length && u < PATH[k + 1][0]));
  const [t0, a] = PATH[i];
  const [t1, b] = PATH[i + 1];
  const s = (u - t0) / (t1 - t0);
  const e = s * s * s * (10 - 15 * s + 6 * s * s); // minimum-jerk blend
  return a.map((v, k) => v + (b[k] - v) * e) as Pose;
}

export type Health = { rms: number[]; limit: number; baseline: number; detectedAt: number | null; wave: number[]; waveRate: number };

function simulateHealth(fault: boolean): Health {
  const r = rng(7);
  const rate = 2400;
  const bpfo = 37; // outer-race ball pass frequency at this joint speed, Hz
  const wave: number[] = [];
  let ring = 0, ringV = 0, phase = 0;
  for (let k = 0; k < DURATION * rate; k++) {
    const t = k / rate;
    const speed = Math.abs(robotPose(t + 0.01)[2] - robotPose(t - 0.01)[2]) / 0.02;
    const wear = fault ? clamp((t - 7) / 13, 0, 1) ** 1.6 : 0;
    phase += bpfo / rate;
    if (phase >= 1) {
      phase -= 1;
      ringV += wear * 900 * (0.8 + 0.4 * r());
    }
    const w0 = 2 * Math.PI * 310;
    ringV += (-2 * 0.045 * w0 * ringV - w0 * w0 * ring) / rate;
    ring += ringV / rate;
    wave.push(0.16 * gauss(r) + 0.03 * Math.min(speed, 2) * Math.sin(2 * Math.PI * 48 * t) + ring);
  }
  const rms: number[] = [];
  const win = rate / 2;
  for (let i = 0; i < DURATION * RATE; i++) {
    const end = Math.max(win, Math.floor((i / RATE) * rate));
    let s = 0;
    for (let k = end - win; k < end; k++) s += wave[k] * wave[k];
    rms.push(Math.sqrt(s / win));
  }
  const base = rms.slice(0, 6 * RATE);
  const mean = base.reduce((a, b) => a + b, 0) / base.length;
  const sd = Math.sqrt(base.reduce((a, b) => a + (b - mean) ** 2, 0) / base.length);
  const limit = mean + 6 * sd;
  const at = rms.findIndex((v, i) => i > 6 * RATE && rms.slice(i, i + 15).every((x) => x > limit) && v > limit);
  return { rms, limit, baseline: mean, detectedAt: at < 0 ? null : at / RATE, wave, waveRate: rate };
}

/* ---------- 3. AI behaviour: random scenarios, then a search around the failures ---------- */

export type Scenario = { x: number; y: number; turn: number; light: number; cover: number; a: boolean; b: boolean; searched: boolean };

function simulateScenarios(): Scenario[] {
  const r = rng(21);
  const tolerance = 0.012; // metres the gripper can be off and still hold the part
  const error = (s: { light: number; cover: number; x: number; y: number }, n: number, dark: number, hidden: number) =>
    Math.abs(n) * (0.0032 + dark * (1 - s.light) ** 2 + hidden * s.cover ** 2 + 0.004 * Math.hypot(s.x, s.y));
  const list: Scenario[] = [];
  const add = (x: number, y: number, light: number, cover: number, searched: boolean) => {
    const s = { x: clamp(x, -1, 1), y: clamp(y, -1, 1), light: clamp(light, 0.05, 1), cover: clamp(cover, 0, 0.8) };
    const n = gauss(r);
    // Version B copes better in the dark, but got worse when the part is partly hidden.
    list.push({ ...s, turn: r() * Math.PI, a: error(s, n, 0.011, 0.007) < tolerance, b: error(s, n, 0.003, 0.03) < tolerance, searched });
  };
  for (let i = 0; i < 80; i++) add(r() * 2 - 1, r() * 2 - 1, r(), r() * 0.8, false);
  while (list.length < 240) {
    const failed = list.filter((s) => !s.b);
    const from = failed.length ? failed[Math.floor(r() * failed.length)] : list[0];
    add(from.x + 0.25 * gauss(r), from.y + 0.25 * gauss(r), from.light + 0.15 * gauss(r), from.cover + 0.1 * gauss(r), true);
  }
  return list;
}

/* ---------- 4. Battery pack: twelve cells, one with raised internal resistance ---------- */

export const WEAK_CELL = 7;
export type Pack = { temp: number[][]; volt: number[][]; amps: number[]; soc: number[] };

function simulatePack(fault: boolean): Pack {
  const out: Pack = { temp: [], volt: [], amps: [], soc: [] };
  const speedup = 40; // battery heating is slow, so this bench runs faster than real time
  const dt = speedup / RATE;
  const res = Array.from({ length: 12 }, (_, i) => (fault && i === WEAK_CELL ? 0.0031 : 0.0011 + 0.00006 * ((i * 5) % 7)));
  const temp = res.map(() => 25);
  let soc = 0.92;
  for (let k = 0; k < DURATION * RATE; k++) {
    const t = k / RATE;
    const amps = t % 6 < 4.2 ? 150 : 20;
    soc -= (amps * dt) / (60 * 3600);
    const ocv = 3.2 + 0.85 * soc + 0.1 * Math.log(Math.max(soc, 0.02) / (1.02 - soc)) * 0.3;
    const next = temp.map((T, i) => {
      const near = [i % 6 ? i - 1 : -1, i % 6 < 5 ? i + 1 : -1, i < 6 ? i + 6 : i - 6].filter((n) => n >= 0);
      const flow = near.reduce((s, n) => s + 0.9 * (temp[n] - T), 0);
      return T + ((amps * amps * res[i] + flow - 1.1 * (T - 25)) / 820) * dt;
    });
    next.forEach((T, i) => (temp[i] = T));
    out.temp.push([...temp]);
    out.volt.push(res.map((R) => ocv - amps * R));
    out.amps.push(amps);
    out.soc.push(soc);
  }
  return out;
}

export type TwinRun = { dyno: Dyno; health: Health; scenarios: Scenario[]; pack: Pack };

/** Bearing: joint 3 of the robot wears out. Cell: one battery cell has high internal resistance. */
export function runTwin(faults = { bearing: true, cell: true }): TwinRun {
  return { dyno: simulateDyno(), health: simulateHealth(faults.bearing), scenarios: simulateScenarios(), pack: simulatePack(faults.cell) };
}
