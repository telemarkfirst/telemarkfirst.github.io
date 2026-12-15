/**
 * Pure calculation functions behind Lesson 7.5 and Modules 14 and 15.
 *
 * The worked numbers in those lessons, and the figures that illustrate them,
 * are computed here so the prose, the picture, and the test cannot disagree.
 * It follows the conventions of mechanicalMath.ts: SI units internally, units
 * stated on every parameter, no React or DOM dependency.
 *
 * Kept in its own file because mechanicalMath.ts belongs to the calculators,
 * and nothing here is rendered by one.
 */

import {G, RPM_TO_RAD_S} from './mechanicalMath';

const DEG_TO_RAD = Math.PI / 180;

// ── Drivetrain ──────────────────────────────────────────────────────────────

/**
 * Time to cover a distance from rest and stop at the end, accelerating and
 * braking at the same constant rate and never exceeding the top speed.
 *
 * Short moves never reach top speed: the speed profile is a triangle and the
 * time depends only on acceleration. Longer moves add a cruise at top speed.
 * Any consistent length unit works (feet with ft/s and ft/s^2, or metres).
 */
export function sprintTime(distance: number, topSpeed: number, acceleration: number): number {
  if (distance <= 0) return 0;
  if (topSpeed <= 0 || acceleration <= 0) return Number.POSITIVE_INFINITY;
  // Distance used getting up to top speed and back down again.
  const rampDistance = (topSpeed * topSpeed) / acceleration;
  if (distance <= rampDistance) return 2 * Math.sqrt(distance / acceleration);
  return distance / topSpeed + topSpeed / acceleration;
}

/**
 * Forward pushing force of an ideal four wheel mecanum drive before the
 * rollers slip.
 *
 * A free roller can only carry force along its own axle, which sits at 45
 * degrees to the direction of travel. Friction caps that force at mu * N, so
 * only cos(45 deg) of it points forward. Units follow the weight passed in.
 */
export function mecanumPushLimit(frictionCoefficient: number, weightOnWheels: number): number {
  return Math.cos(45 * DEG_TO_RAD) * frictionCoefficient * weightOnWheels;
}

// ── Launcher: wheel and exit speed ──────────────────────────────────────────

/** Speed of the wheel's rim, in m/s, for a diameter in metres. */
export function surfaceSpeed(wheelDiameterM: number, rpm: number): number {
  return Math.PI * wheelDiameterM * (rpm / 60);
}

export type LauncherLayout = 'hood' | 'dual';

/**
 * Ideal fraction of rim speed a game piece leaves with.
 *
 * Against a stationary hood the piece rolls: the side on the hood is at rest
 * and the side on the wheel moves at rim speed, so the centre moves at half.
 * Between two wheels at the same rim speed both sides move together.
 */
export function idealExitFraction(layout: LauncherLayout): number {
  return layout === 'hood' ? 0.5 : 1;
}

/**
 * Exit speed in m/s. `transfer` is the measured fraction of the ideal that a
 * real launcher achieves, between 0 and 1, and has to come from test shots.
 */
export function exitSpeed(rimSpeedMS: number, layout: LauncherLayout, transfer: number): number {
  return rimSpeedMS * idealExitFraction(layout) * transfer;
}

// ── Launcher: trajectory without drag ───────────────────────────────────────

/**
 * Launch speed, in m/s, that passes through a point `distanceM` away and
 * `riseM` above the exit, leaving at `angleDeg` above horizontal.
 *
 * Returns null when no speed works: the straight line along the launch angle
 * has to pass above the target, because gravity only ever pulls the path down
 * from that line.
 */
export function launchSpeedForTarget(
  distanceM: number,
  riseM: number,
  angleDeg: number,
): number | null {
  const angle = angleDeg * DEG_TO_RAD;
  const drop = distanceM * Math.tan(angle) - riseM;
  if (distanceM <= 0 || drop <= 0 || angleDeg >= 90) return null;
  return Math.sqrt((G * distanceM * distanceM) / (2 * Math.cos(angle) ** 2 * drop));
}

/** Height above the exit, in metres, after travelling `xM` horizontally. */
export function trajectoryHeight(speedMS: number, angleDeg: number, xM: number): number {
  const angle = angleDeg * DEG_TO_RAD;
  return xM * Math.tan(angle) - (G * xM * xM) / (2 * (speedMS * Math.cos(angle)) ** 2);
}

export interface Arrival {
  /** Flight time to the given distance, in seconds. */
  timeS: number;
  /** Vertical speed on arrival, in m/s. Negative means descending. */
  verticalSpeedMS: number;
  /** Angle below horizontal on arrival, in degrees. Negative means still rising. */
  descentAngleDeg: number;
}

export function arrival(speedMS: number, angleDeg: number, distanceM: number): Arrival {
  const angle = angleDeg * DEG_TO_RAD;
  const horizontal = speedMS * Math.cos(angle);
  const timeS = distanceM / horizontal;
  const verticalSpeedMS = speedMS * Math.sin(angle) - G * timeS;
  return {
    timeS,
    verticalSpeedMS,
    descentAngleDeg: Math.atan2(-verticalSpeedMS, horizontal) / DEG_TO_RAD,
  };
}

/** Horizontal distance and height above the exit of the highest point. */
export function apex(speedMS: number, angleDeg: number): {xM: number; heightM: number} {
  const angle = angleDeg * DEG_TO_RAD;
  const vertical = speedMS * Math.sin(angle);
  return {
    xM: (speedMS * Math.cos(angle) * vertical) / G,
    heightM: (vertical * vertical) / (2 * G),
  };
}

/**
 * Height error at the target, in metres, for a small fractional speed error.
 *
 * Linearised: dy = 2 * (d * tan(angle) - rise) * (dv / v). A shot that is 1%
 * slow arrives this far low when `speedErrorFraction` is 0.01.
 */
export function heightErrorForSpeedError(
  distanceM: number,
  riseM: number,
  angleDeg: number,
  speedErrorFraction: number,
): number {
  return 2 * (distanceM * Math.tan(angleDeg * DEG_TO_RAD) - riseM) * speedErrorFraction;
}

// ── Launcher: flywheel energy ───────────────────────────────────────────────

/** Moment of inertia of a uniform solid disc, kg m^2. */
export function discInertia(massKg: number, radiusM: number): number {
  return 0.5 * massKg * radiusM * radiusM;
}

/** Moment of inertia of a thin ring with all its mass at one radius, kg m^2. */
export function ringInertia(massKg: number, radiusM: number): number {
  return massKg * radiusM * radiusM;
}

/** Kinetic energy stored in a spinning wheel, in joules. */
export function flywheelEnergy(inertiaKgM2: number, rpm: number): number {
  const omega = rpm * RPM_TO_RAD_S;
  return 0.5 * inertiaKgM2 * omega * omega;
}

/** Kinetic energy of a moving mass, in joules, ignoring its spin. */
export function kineticEnergy(massKg: number, speedMS: number): number {
  return 0.5 * massKg * speedMS * speedMS;
}

/**
 * Wheel speed, in RPM, after giving up `energyTakenJ` with no motor help.
 * Returns 0 when the shot asks for more energy than the wheel holds.
 */
export function speedAfterShot(inertiaKgM2: number, rpm: number, energyTakenJ: number): number {
  const remaining = flywheelEnergy(inertiaKgM2, rpm) - energyTakenJ;
  if (remaining <= 0 || inertiaKgM2 <= 0) return 0;
  return Math.sqrt((2 * remaining) / inertiaKgM2) / RPM_TO_RAD_S;
}

/**
 * Time, in seconds, for a motor at full voltage to take a wheel from
 * `fromRpm` to `targetRpm`.
 *
 * Uses the straight line motor curve of Lesson 6.1, torque falling from stall
 * torque at rest to zero at free speed, and ignores friction and air drag.
 * `freeRpm` and `stallTorqueNm` are measured at the wheel, after any gearing.
 * A target at or above free speed is never reached.
 */
export function spinUpTime(
  inertiaKgM2: number,
  freeRpm: number,
  stallTorqueNm: number,
  targetRpm: number,
  fromRpm = 0,
): number {
  if (targetRpm <= fromRpm) return 0;
  if (targetRpm >= freeRpm || stallTorqueNm <= 0) return Number.POSITIVE_INFINITY;
  const timeConstant = (inertiaKgM2 * freeRpm * RPM_TO_RAD_S) / stallTorqueNm;
  return -timeConstant * Math.log((freeRpm - targetRpm) / (freeRpm - fromRpm));
}

// ── Whole robot ─────────────────────────────────────────────────────────────

export interface MassPoint {
  name: string;
  massKg: number;
  /** Distance forward of the middle of the wheelbase, in metres. */
  xM: number;
  /** Height above the floor, in metres. */
  zM: number;
}

export interface CentreOfMass {
  massKg: number;
  xM: number;
  zM: number;
}

/** Mass weighted average position. An empty or massless list sits at the origin. */
export function centreOfMass(parts: MassPoint[]): CentreOfMass {
  const massKg = parts.reduce((sum, part) => sum + part.massKg, 0);
  if (massKg <= 0) return {massKg: 0, xM: 0, zM: 0};
  return {
    massKg,
    xM: parts.reduce((sum, part) => sum + part.massKg * part.xM, 0) / massKg,
    zM: parts.reduce((sum, part) => sum + part.massKg * part.zM, 0) / massKg,
  };
}

/**
 * Deceleration, in units of g, at which the rear wheels lift.
 *
 * `marginM` is the horizontal distance from the centre of mass to the front
 * wheel contact line. Compare the result with the tyre's friction
 * coefficient: below it, the robot tips before the wheels slide.
 */
export function tipThresholdG(marginM: number, heightM: number): number {
  if (heightM <= 0) return Number.POSITIVE_INFINITY;
  return marginM / heightM;
}

/** Whole cycles that fit in a period. A part cycle scores nothing. */
export function cyclesInPeriod(periodS: number, cycleS: number): number {
  if (cycleS <= 0) return 0;
  return Math.floor(periodS / cycleS);
}
