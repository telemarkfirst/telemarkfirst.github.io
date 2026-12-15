const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

/**
 * Unit tests for the calculations behind Lesson 7.5 and Modules 14 and 15.
 *
 * Those lessons print worked numbers a student is told to check by hand. Each
 * printed number is asserted here against the same functions the figures use,
 * so an edit to the math that would make a lesson wrong fails this test
 * instead of reaching a reader.
 */

const root = path.resolve(__dirname, '..');

function load(relative) {
  const {outputText} = ts.transpileModule(fs.readFileSync(path.join(root, relative), 'utf8'), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022},
  });
  const moduleExports = {};
  new Function('exports', 'require', 'module', outputText)(
    moduleExports,
    (request) => (request === './mechanicalMath' ? load('src/telemark/mechanicalMath.ts') : require(request)),
    {exports: moduleExports},
  );
  return moduleExports;
}

const B = load('src/telemark/robotBuildMath.ts');

let checks = 0;
function near(actual, expected, tolerance, message) {
  checks += 1;
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${message}: expected ${expected} +/- ${tolerance}, got ${actual}`,
  );
}
function ok(condition, message) {
  checks += 1;
  assert.ok(condition, message);
}

// ── Sprint time (Lesson 7.5) ────────────────────────────────────────────────
// At 10 ft/s^2, ramping to 6 ft/s and back uses 6^2 / 10 = 3.6 ft.
near(B.sprintTime(8, 4, 10), 2.4, 1e-9, '8 ft at 4 ft/s cruises: 8/4 + 4/10');
near(B.sprintTime(8, 6, 10), 8 / 6 + 0.6, 1e-9, '8 ft at 6 ft/s cruises');
near(B.sprintTime(8, 8, 10), 1.8, 1e-9, '8 ft at 8 ft/s cruises');
near(B.sprintTime(3, 4, 10), 1.15, 1e-9, '3 ft at 4 ft/s cruises briefly');
near(B.sprintTime(3, 6, 10), 2 * Math.sqrt(0.3), 1e-9, '3 ft never reaches 6 ft/s');
near(B.sprintTime(3, 8, 10), B.sprintTime(3, 6, 10), 1e-12, 'top speed is irrelevant on a triangle profile');
near(B.sprintTime(3.6, 6, 10), 1.2, 1e-9, 'the two branches meet at the ramp distance');
near(B.sprintTime(0, 6, 10), 0, 0, 'no distance takes no time');
ok(B.sprintTime(5, 0, 10) === Number.POSITIVE_INFINITY, 'a robot with no speed never arrives');
ok(B.sprintTime(5, 6, 0) === Number.POSITIVE_INFINITY, 'a robot that cannot accelerate never arrives');
ok(B.sprintTime(8, 8, 10) < B.sprintTime(8, 6, 10), 'more top speed helps on a long move');

// ── Mecanum push limit (Lesson 7.5) ─────────────────────────────────────────
near(B.mecanumPushLimit(1, 30), 21.213, 0.001, '30 lb at mu 1.0 gives 21.2 lbf forward');
near(B.mecanumPushLimit(1, 1), Math.SQRT1_2, 1e-12, 'the factor is cos 45 degrees');
near(B.mecanumPushLimit(0, 30), 0, 0, 'no friction, no push');

// ── Surface and exit speed (Lesson 14.1) ────────────────────────────────────
// 96 mm wheel at 3000 RPM: pi * 0.096 m * 50 rev/s.
near(B.surfaceSpeed(0.096, 3000), 15.08, 0.001, 'rim speed of a 96 mm wheel at 3000 RPM');
near(B.surfaceSpeed(0.096, 0), 0, 0, 'a stopped wheel has no rim speed');
near(B.idealExitFraction('hood'), 0.5, 0, 'a piece rolling on a hood leaves at half rim speed');
near(B.idealExitFraction('dual'), 1, 0, 'two matched wheels pass rim speed on');
near(B.exitSpeed(15.08, 'hood', 1), 7.54, 1e-9, 'ideal hooded exit speed');
near(B.exitSpeed(15.08, 'hood', 0.85), 6.409, 0.001, 'hooded exit speed at 85% transfer');
near(B.exitSpeed(15.08, 'dual', 0.85), 12.818, 0.001, 'dual wheel exit speed at 85% transfer');

// ── Trajectory (Lesson 14.2) ────────────────────────────────────────────────
// The worked shot: 2.0 m away, 0.80 m up, leaving at 50 degrees.
const worked = B.launchSpeedForTarget(2, 0.8, 50);
near(worked, 5.475, 0.001, 'launch speed for the worked shot');
near(B.trajectoryHeight(worked, 50, 2), 0.8, 1e-9, 'the computed speed passes through the target');
near(B.trajectoryHeight(worked, 50, 0), 0, 0, 'the path starts at the exit');

const workedArrival = B.arrival(worked, 50, 2);
near(workedArrival.timeS, 0.568, 0.001, 'flight time of the worked shot');
near(workedArrival.verticalSpeedMS, -1.379, 0.001, 'the worked shot arrives descending');
near(workedArrival.descentAngleDeg, 21.4, 0.05, 'descent angle of the worked shot');

const workedApex = B.apex(worked, 50);
near(workedApex.xM, 1.505, 0.001, 'the apex is short of the target');
near(workedApex.heightM, 0.897, 0.001, 'apex height above the exit');
near(B.trajectoryHeight(worked, 50, workedApex.xM), workedApex.heightM, 1e-9, 'apex lies on the path');

// The fixed 50 degree table in the lesson.
for (const [distance, speed, descent] of [
  [1.0, 5.504, -22.2],
  [1.5, 5.2, 7.1],
  [2.5, 5.834, 28.9],
  [3.0, 6.204, 33.4],
]) {
  const v = B.launchSpeedForTarget(distance, 0.8, 50);
  near(v, speed, 0.001, `launch speed at ${distance} m`);
  near(B.arrival(v, 50, distance).descentAngleDeg, descent, 0.05, `descent angle at ${distance} m`);
}

// The angle comparison table at 2.0 m.
for (const [angle, speed, descent, errorMm] of [
  [35, 6.977, -5.7, 12.0],
  [40, 6.169, 2.2, 17.6],
  [60, 5.427, 43.0, 53.3],
  [65, 5.61, 53.4, 69.8],
]) {
  const v = B.launchSpeedForTarget(2, 0.8, angle);
  near(v, speed, 0.001, `launch speed at ${angle} degrees`);
  near(B.arrival(v, angle, 2).descentAngleDeg, descent, 0.05, `descent at ${angle} degrees`);
  near(B.heightErrorForSpeedError(2, 0.8, angle, 0.01) * 1000, errorMm, 0.05, `1% error at ${angle} degrees`);
}

near(B.heightErrorForSpeedError(2, 0.8, 50, 0.01), 0.0317, 0.0001, '1% slow is about 32 mm low');
// The linear estimate should agree with the exact path for a small error.
near(
  0.8 - B.trajectoryHeight(worked * 0.99, 50, 2),
  B.heightErrorForSpeedError(2, 0.8, 50, 0.01),
  0.001,
  'linearised height error matches the exact path at 1%',
);
near(B.trajectoryHeight(worked * 0.97, 50, 2), 0.701, 0.001, 'a 3% slow shot is about 0.10 m low');

ok(B.launchSpeedForTarget(2, 0.8, 20) === null, 'a 20 degree line passes under a target 0.8 m up at 2 m');
ok(B.launchSpeedForTarget(2, 0.8, 90) === null, 'a vertical shot never travels sideways');
ok(B.launchSpeedForTarget(0, 0.8, 50) === null, 'zero distance is not a shot');

// ── Flywheel energy (Lesson 14.3) ───────────────────────────────────────────
const light = B.discInertia(0.1, 0.048);
const heavy = light + B.ringInertia(0.2, 0.04);
near(light, 1.152e-4, 1e-9, 'inertia of a 100 g, 96 mm disc');
near(heavy, 4.352e-4, 1e-9, 'inertia after adding a 200 g ring at 40 mm');
near(B.flywheelEnergy(light, 3000), 5.685, 0.001, 'energy in the light wheel at 3000 RPM');
near(B.flywheelEnergy(heavy, 3000), 21.476, 0.001, 'energy in the heavy wheel at 3000 RPM');

const pieceEnergy = B.kineticEnergy(0.03, 6.4);
near(pieceEnergy, 0.6144, 1e-9, 'kinetic energy of a 30 g piece at 6.4 m/s');
const taken = 2 * pieceEnergy;

near(B.speedAfterShot(light, 3000, taken), 2656, 0.5, 'light wheel after one shot');
near(B.speedAfterShot(heavy, 3000, taken), 2913, 0.5, 'heavy wheel after one shot');
near(B.speedAfterShot(light, 2656.06, taken), 2260, 1, 'light wheel after two shots');
near(B.speedAfterShot(heavy, 2912.91, taken), 2823, 1, 'heavy wheel after two shots');
near(B.speedAfterShot(light, 3000, 0), 3000, 1e-6, 'no energy taken, no speed lost');
near(B.speedAfterShot(light, 3000, 100), 0, 0, 'a shot cannot take more energy than the wheel holds');

// Motor: 6000 RPM free, 1.47 kgf cm stall, driving the wheel directly.
const stall = 1.47 * 0.0980665;
near(stall, 0.1442, 0.0001, 'stall torque in N m');
near(B.spinUpTime(light, 6000, stall, 3000), 0.348, 0.001, 'light wheel spin-up to half free speed');
near(B.spinUpTime(heavy, 6000, stall, 3000), 1.315, 0.001, 'heavy wheel spin-up to half free speed');
near(
  B.spinUpTime(light, 6000, stall, 3000, B.speedAfterShot(light, 3000, taken)),
  0.054,
  0.001,
  'light wheel recovery after one shot',
);
near(
  B.spinUpTime(heavy, 6000, stall, 3000, B.speedAfterShot(heavy, 3000, taken)),
  0.054,
  0.001,
  'heavy wheel recovery after one shot',
);
ok(B.spinUpTime(light, 6000, stall, 6000) === Number.POSITIVE_INFINITY, 'free speed is never reached');
near(B.spinUpTime(light, 6000, stall, 2000, 3000), 0, 0, 'already above the target');

// ── Centre of mass and tipping (Lesson 15.1) ────────────────────────────────
const batteryHigh = [
  {name: 'Drivetrain and frame', massKg: 4.6, xM: 0, zM: 0.05},
  {name: 'Battery', massKg: 0.6, xM: 0.1, zM: 0.2},
  {name: 'Control Hub and wiring', massKg: 0.5, xM: -0.05, zM: 0.12},
  {name: 'Intake', massKg: 1.2, xM: 0.19, zM: 0.09},
  {name: 'Indexer and feeder', massKg: 0.8, xM: 0.04, zM: 0.22},
  {name: 'Launcher', massKg: 2.3, xM: 0.02, zM: 0.33},
];
const batteryLow = batteryHigh.map((part) =>
  part.name === 'Battery' ? {...part, xM: -0.1, zM: 0.06} : part,
);

const high = B.centreOfMass(batteryHigh);
near(high.massKg, 10, 1e-9, 'the example robot totals 10 kg');
near(high.xM, 0.0341, 1e-4, 'centre of mass forward offset, battery high');
near(high.zM, 0.1453, 1e-4, 'centre of mass height, battery high');
near(B.tipThresholdG(0.168 - high.xM, high.zM), 0.922, 0.001, 'tips before sliding at mu 1.0');

const low = B.centreOfMass(batteryLow);
near(low.xM, 0.0221, 1e-4, 'centre of mass forward offset, battery low');
near(low.zM, 0.1369, 1e-4, 'centre of mass height, battery low');
near(B.tipThresholdG(0.168 - low.xM, low.zM), 1.066, 0.001, 'slides before tipping at mu 1.0');

const empty = B.centreOfMass([]);
near(empty.massKg + empty.xM + empty.zM, 0, 0, 'an empty parts list sits at the origin');
ok(B.tipThresholdG(0.1, 0) === Number.POSITIVE_INFINITY, 'a robot with no height cannot tip');

// ── Cycles (Lesson 15.3) ────────────────────────────────────────────────────
near(B.cyclesInPeriod(120, 9.5), 12, 0, '9.5 s cycles in a 120 s driver period');
near(B.cyclesInPeriod(120, 8.5), 14, 0, '8.5 s cycles in a 120 s driver period');
near(B.cyclesInPeriod(120, 0), 0, 0, 'a zero length cycle is not a cycle');

console.log(`Robot build math tests passed (${checks} assertions)`);
