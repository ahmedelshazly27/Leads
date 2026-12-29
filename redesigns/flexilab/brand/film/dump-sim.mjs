// Writes the twin's simulation run to JSON for Blender and the overlays.
import { writeFileSync } from "node:fs";
import { runTwin, robotPose, solveArm, DURATION, RATE } from "../../site/src/lib/twin-sim.ts";
const run = runTwin();
const pose = Array.from({ length: DURATION * RATE }, (_, i) => robotPose(i / RATE));
const reach = run.scenarios.slice(0, 40).map((s) => solveArm(0.74 + s.x * 0.12, s.y * 0.28, 0.46, s.turn, 0));
writeFileSync(process.argv[2], JSON.stringify({ ...run, pose, reach, RATE }));
const f = (v) => v.toFixed(2), s = run.scenarios, rnd = s.filter((x) => !x.searched), sea = s.filter((x) => x.searched);
for (const t of [1, 3.9, 7.9, 11.9, 15.9, 19.9, 23.9]) { const i = Math.floor(t * RATE);
  console.log(t, "rpm", f(run.dyno.rpm[i]), "Nm", f(run.dyno.torque[i]), "A", f(run.dyno.current[i]), "C", f(run.dyno.temp[i]), "| rms", f(run.health.rms[i]), "| cell8", f(run.pack.temp[i][7]), "cell1", f(run.pack.temp[i][0]), "V8", f(run.pack.volt[i][7])); }
console.log("limit", f(run.health.limit), "base", f(run.health.baseline), "detected", run.health.detectedAt);
console.log("random fails A/B", rnd.filter((x) => !x.a).length, rnd.filter((x) => !x.b).length, "of", rnd.length, "| search B", sea.filter((x) => !x.b).length, "of", sea.length, "A", sea.filter((x) => !x.a).length);
console.log(robotPose(0.6).map(f).join(" "));
