import React from 'react';
import BaseFigure, {visualStyles as s} from './visuals/Figure';
import blockStyles from './RobotBuildDiagrams.module.css';
import {
  apex,
  arrival,
  centreOfMass,
  cyclesInPeriod,
  discInertia,
  kineticEnergy,
  launchSpeedForTarget,
  ringInertia,
  speedAfterShot,
  tipThresholdG,
  trajectoryHeight,
  type MassPoint,
} from '@site/src/telemark/robotBuildMath';

/**
 * Diagrams for Lesson 7.5 and Modules 14 and 15.
 *
 * Same rules as EngineeringDiagrams.tsx: plain SVG, a prose description for
 * assistive technology, and theme tokens for every color so the figures read
 * in both the light and dark themes. Where a figure shows numbers, they come
 * from robotBuildMath.ts, the same functions the lesson's worked example is
 * tested against.
 */

const ACCENT = 'var(--tm-accent)';
const BLUE = 'var(--tm-blue-soft)';
const WARN = 'var(--tm-warn)';
const GOOD = 'var(--tm-success)';
const BAD = 'var(--tm-danger)';
const INK = 'var(--tm-text-strong)';
const MUTED = 'var(--tm-text-muted)';
const LINE = 'var(--tm-border-strong)';
const PANEL = 'var(--tm-surface-1)';

/** A Figure with room below it, for diagrams that a paragraph follows. */
function Figure(props: React.ComponentProps<typeof BaseFigure>): React.JSX.Element {
  return (
    <div className={blockStyles.block}>
      <BaseFigure {...props} />
    </div>
  );
}

/** A straight arrow with an open head, used for forces and velocities. */
function Arrow({
  x1,
  y1,
  x2,
  y2,
  color,
  width = 1.8,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  width?: number;
}): React.JSX.Element {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 6;
  const left = angle + Math.PI * 0.82;
  const right = angle - Math.PI * 0.82;
  return (
    <path
      d={`M ${x1} ${y1} L ${x2} ${y2} M ${x2 + Math.cos(left) * head} ${y2 + Math.sin(left) * head} L ${x2} ${y2} L ${x2 + Math.cos(right) * head} ${y2 + Math.sin(right) * head}`}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

// ── Lesson 7.5: how four diagonal forces add ────────────────────────────────

type WheelSpin = 1 | -1;

function MecanumPanel({
  originX,
  title,
  spins,
  net,
  cancels,
}: {
  originX: number;
  title: string;
  /** Front left, front right, rear left, rear right. 1 is forward. */
  spins: [WheelSpin, WheelSpin, WheelSpin, WheelSpin];
  net: 'forward' | 'right';
  cancels: string;
}): React.JSX.Element {
  const cx = originX + 90;
  const cy = 112;
  // Each wheel: offset from center, and the sideways sign of the force it
  // makes when spinning forward. Front left and rear right push right.
  const wheels: {dx: number; dy: number; side: 1 | -1}[] = [
    {dx: -46, dy: -44, side: 1},
    {dx: 46, dy: -44, side: -1},
    {dx: -46, dy: 44, side: -1},
    {dx: 46, dy: 44, side: 1},
  ];
  return (
    <g>
      <text className={s.axisLabel} x={cx} y="22" textAnchor="middle">
        {title}
      </text>
      <rect x={cx - 34} y={cy - 60} width="68" height="120" rx="4" fill={PANEL} stroke={LINE} strokeWidth="1.2" />
      <path d={`M ${cx - 7} ${cy - 44} L ${cx} ${cy - 54} L ${cx + 7} ${cy - 44}`} fill="none" stroke={MUTED} strokeWidth="1.2" />
      <text className={s.tickLabel} x={cx} y={cy - 30} textAnchor="middle">
        front
      </text>
      {wheels.map((wheel, index) => {
        const wx = cx + wheel.dx;
        const wy = cy + wheel.dy;
        const spin = spins[index];
        // Seen from above, the rollers on top of each wheel point at the
        // middle of the robot, so the four wheels draw an X.
        const lean = wheel.dx * wheel.dy > 0 ? 1 : -1;
        const fx = wheel.side * spin * 21;
        const fy = -spin * 21;
        return (
          <g key={`${wheel.dx},${wheel.dy}`}>
            <rect x={wx - 9} y={wy - 20} width="18" height="40" rx="3" fill="var(--tm-accent-a12)" stroke={ACCENT} strokeWidth="1.3" />
            {[-11, 0, 11].map((offset) => (
              <line
                key={offset}
                x1={wx - 6}
                y1={wy + offset - 6 * lean}
                x2={wx + 6}
                y2={wy + offset + 6 * lean}
                stroke={ACCENT}
                strokeWidth="1.1"
              />
            ))}
            <Arrow x1={wx} y1={wy} x2={wx + fx} y2={wy + fy} color={WARN} />
          </g>
        );
      })}
      {net === 'forward' ? (
        <Arrow x1={cx} y1={cy + 22} x2={cx} y2={cy - 14} color={GOOD} width={2.6} />
      ) : (
        <Arrow x1={cx - 18} y1={cy + 12} x2={cx + 18} y2={cy + 12} color={GOOD} width={2.6} />
      )}
      <text className={s.tickLabel} x={cx} y="196" textAnchor="middle">
        {cancels}
      </text>
    </g>
  );
}

export function MecanumForceDiagram(): React.JSX.Element {
  return (
    <Figure
      caption="Four diagonal pushes, one net direction"
      description="Two top views of a four wheel mecanum robot. In the first, all four wheels spin forward: each pushes diagonally, the sideways parts cancel in pairs, and the robot moves forward. In the second, the front left and rear right wheels spin forward while the other two spin backward: the fore and aft parts cancel and the robot moves to the right."
      viewBox="0 0 400 206"
      legend={[
        {color: WARN, label: 'Push from one wheel'},
        {color: GOOD, label: 'Net push on the robot'},
      ]}
      note="Each wheel can only push along a diagonal, because its rollers spin freely in the other direction. Only cos 45 degrees, about 71%, of each push points where the robot is going. The rest is cancelled by another wheel, and it is paid for in traction and battery current. The lines on each wheel are the rollers seen from above. The roller touching the floor is angled the other way."
    >
      <MecanumPanel originX={10} title="all four forward" spins={[1, 1, 1, 1]} net="forward" cancels="sideways parts cancel" />
      <line x1="200" y1="14" x2="200" y2="198" stroke={LINE} strokeWidth="1" strokeDasharray="3 4" />
      <MecanumPanel originX={210} title="diagonal pairs opposed" spins={[1, -1, -1, 1]} net="right" cancels="fore and aft parts cancel" />
    </Figure>
  );
}

// ── Lesson 14.1: single wheel and hood ──────────────────────────────────────

export function FlywheelLauncherDiagram(): React.JSX.Element {
  const cx = 172;
  const cy = 128;
  const wheelR = 44;
  const pieceR = 15;
  const centerR = wheelR + pieceR;
  const hoodR = wheelR + 2 * pieceR;
  // Angles are measured anticlockwise from the right, as on paper. The wheel
  // turns clockwise, so a piece travels from the lower left over to the exit.
  const at = (radius: number, degrees: number): [number, number] => {
    const a = (degrees * Math.PI) / 180;
    return [cx + radius * Math.cos(a), cy - radius * Math.sin(a)];
  };
  const exitDegrees = 140;
  const [hoodStartX, hoodStartY] = at(hoodR, 232);
  const [hoodEndX, hoodEndY] = at(hoodR, exitDegrees);
  const [hoodMidX, hoodMidY] = at(hoodR, 188);
  const [midX, midY] = at(centerR, 190);
  const [exitX, exitY] = at(centerR, exitDegrees);
  // Leaving tangent to the circle: 50 degrees above horizontal at 140 degrees.
  const launchDegrees = exitDegrees - 90;
  const launch = (launchDegrees * Math.PI) / 180;
  const flyX = exitX + Math.cos(launch) * 66;
  const flyY = exitY - Math.sin(launch) * 66;
  const aheadX = exitX + Math.cos(launch) * 90;
  const aheadY = exitY - Math.sin(launch) * 90;
  // The arc that marks the launch angle, from level up to the exit direction.
  const arcR = 22;
  const arcEndX = exitX + Math.cos(launch) * arcR;
  const arcEndY = exitY - Math.sin(launch) * arcR;
  // An arrow just outside the rim, on the side away from the hood.
  const [spinFromX, spinFromY] = at(wheelR + 8, 38);
  const [spinToX, spinToY] = at(wheelR + 8, -18);
  const [spinTipFromX, spinTipFromY] = at(wheelR + 8, -8);

  return (
    <Figure
      caption="One wheel and a hood"
      description="Side view of a flywheel launcher. A wheel turns clockwise. A curved hood wraps the left side of the wheel, one game piece diameter away from the rim. The piece is fed in at the bottom, squeezed between the moving rim and the stationary hood, rolls around the wheel, and leaves where the hood ends, travelling up and over the wheel at about half the rim speed with backspin."
      viewBox="0 0 400 214"
      legend={[
        {color: ACCENT, label: 'Wheel rim, moving at rim speed'},
        {color: BLUE, label: 'Hood, not moving'},
        {color: WARN, label: 'Game piece'},
      ]}
      note="The side of the piece touching the hood is at rest and the side touching the wheel moves at rim speed, so its center moves at half. The angle of the hood where it ends is the launch angle."
    >
      <circle cx={cx} cy={cy} r={wheelR} fill="var(--tm-accent-a12)" stroke={ACCENT} strokeWidth="1.8" />
      <circle cx={cx} cy={cy} r="4" fill={ACCENT} />
      <path
        d={`M ${spinFromX} ${spinFromY} A ${wheelR + 8} ${wheelR + 8} 0 0 1 ${spinToX} ${spinToY}`}
        fill="none"
        stroke={ACCENT}
        strokeWidth="1.4"
      />
      <Arrow x1={spinTipFromX} y1={spinTipFromY} x2={spinToX} y2={spinToY} color={ACCENT} width={1.4} />
      <text className={s.tickLabel} x={cx + wheelR + 16} y={cy - 2}>
        rim speed
      </text>

      <path
        d={`M ${hoodStartX} ${hoodStartY} A ${hoodR} ${hoodR} 0 0 1 ${hoodEndX} ${hoodEndY}`}
        fill="none"
        stroke={BLUE}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <text className={s.tickLabel} x={hoodMidX - 8} y={hoodMidY + 3} textAnchor="end">
        hood
      </text>

      <circle cx={midX} cy={midY} r={pieceR} fill="none" stroke={WARN} strokeWidth="1.3" strokeDasharray="3 3" />
      <text className={s.tickLabel} x={hoodStartX + 12} y={hoodStartY + 8}>
        fed in here
      </text>

      <line x1={exitX} y1={exitY} x2={exitX + 30} y2={exitY} stroke={MUTED} strokeWidth="1" strokeDasharray="2 3" />
      <path
        d={`M ${exitX + arcR} ${exitY} A ${arcR} ${arcR} 0 0 0 ${arcEndX} ${arcEndY}`}
        fill="none"
        stroke={MUTED}
        strokeWidth="1"
      />
      <circle cx={exitX} cy={exitY} r={pieceR} fill="var(--tm-surface-3)" stroke={WARN} strokeWidth="1.6" />
      <Arrow x1={exitX} y1={exitY} x2={flyX} y2={flyY} color={WARN} width={2} />
      <circle cx={aheadX} cy={aheadY} r={pieceR} fill="none" stroke={WARN} strokeWidth="1.3" strokeDasharray="3 3" />
      <text className={s.tickLabel} x={exitX - pieceR - 6} y={exitY - 6} textAnchor="end">
        launch angle
      </text>

      <text className={s.pointLabel} x={aheadX + 24} y={aheadY + 2}>
        <tspan x={aheadX + 24}>exit speed is about</tspan>
        <tspan x={aheadX + 24} dy="13">
          half of rim speed
        </tspan>
      </text>
    </Figure>
  );
}

// ── Lesson 14.2: the worked shot ────────────────────────────────────────────

const SHOT = {distanceM: 2, exitHeightM: 0.3, riseM: 0.8, angleDeg: 50} as const;

export function TrajectoryDiagram(): React.JSX.Element {
  const speed = launchSpeedForTarget(SHOT.distanceM, SHOT.riseM, SHOT.angleDeg) ?? 0;
  const top = apex(speed, SHOT.angleDeg);
  const descent = arrival(speed, SHOT.angleDeg, SHOT.distanceM).descentAngleDeg;
  const slowDrop = SHOT.riseM - trajectoryHeight(speed * 0.97, SHOT.angleDeg, SHOT.distanceM);

  // One scale on both axes, so angles on the page are the real angles.
  const scale = 110;
  const originX = 50;
  const floorY = 192;
  const px = (xM: number): number => originX + xM * scale;
  const py = (heightM: number): number => floorY - heightM * scale;
  const pathFor = (v: number): string =>
    Array.from({length: 45}, (_unused, index) => {
      const xM = (index / 44) * 2.1;
      const yM = SHOT.exitHeightM + trajectoryHeight(v, SHOT.angleDeg, xM);
      return `${index === 0 ? 'M' : 'L'} ${px(xM).toFixed(1)} ${py(yM).toFixed(1)}`;
    }).join(' ');

  const targetY = py(SHOT.exitHeightM + SHOT.riseM);
  const exitY = py(SHOT.exitHeightM);

  return (
    <Figure
      caption="The worked shot, drawn to scale"
      description={`A projectile path from a launcher exit 0.30 m above the floor to a target 2.0 m away and 1.10 m above the floor, launched at 50 degrees and ${speed.toFixed(2)} meters per second. The path peaks ${top.xM.toFixed(2)} m out, before the target, and arrives descending at ${descent.toFixed(0)} degrees. A second path 3 percent slower passes ${(slowDrop * 1000).toFixed(0)} mm below the target.`}
      viewBox="0 0 400 212"
      legend={[
        {color: ACCENT, label: `${speed.toFixed(2)} m/s, on target`},
        {color: BAD, label: `3% slow, ${(slowDrop * 1000).toFixed(0)} mm low`},
      ]}
      note="Drag is left out, so a real game piece lands short of this curve. The picture is for choosing an angle and seeing how tight the speed tolerance is. The wheel speed for each distance still comes from test shots."
    >
      <line className={s.axis} x1="24" y1={floorY} x2="380" y2={floorY} />
      <text className={s.tickLabel} x="378" y={floorY - 6} textAnchor="end">
        floor
      </text>

      <path d={pathFor(speed * 0.97)} fill="none" stroke={BAD} strokeWidth="1.4" strokeDasharray="4 3" />
      <path d={pathFor(speed)} fill="none" stroke={ACCENT} strokeWidth="2" />

      {/* Launcher exit and launch angle */}
      <line x1={px(0)} y1={floorY} x2={px(0)} y2={exitY} stroke={LINE} strokeWidth="1.2" />
      <circle cx={px(0)} cy={exitY} r="3.5" fill={ACCENT} />
      <line x1={px(0)} y1={exitY} x2={px(0) + 44} y2={exitY} stroke={MUTED} strokeWidth="1" strokeDasharray="2 3" />
      <text className={s.tickLabel} x={px(0) + 28} y={exitY - 6}>
        50°
      </text>
      <text className={s.tickLabel} x={px(0) + 6} y={exitY + 16}>
        exit, 0.30 m up
      </text>

      {/* Target opening */}
      <line x1={px(SHOT.distanceM) - 14} y1={targetY} x2={px(SHOT.distanceM) + 14} y2={targetY} stroke={GOOD} strokeWidth="3" strokeLinecap="round" />
      <line x1={px(SHOT.distanceM)} y1={targetY} x2={px(SHOT.distanceM)} y2={floorY} stroke={LINE} strokeWidth="1" strokeDasharray="2 3" />
      <text className={s.pointLabel} x={px(SHOT.distanceM) + 20} y={targetY - 2}>
        target, 1.10 m up
      </text>

      {/* Apex */}
      <circle cx={px(top.xM)} cy={py(SHOT.exitHeightM + top.heightM)} r="3" fill={INK} />
      <text className={s.tickLabel} x={px(top.xM)} y={py(SHOT.exitHeightM + top.heightM) - 8} textAnchor="middle">
        peak at {top.xM.toFixed(2)} m
      </text>

      {/* Distance dimension */}
      <line x1={px(0)} y1={floorY + 7} x2={px(SHOT.distanceM)} y2={floorY + 7} stroke={MUTED} strokeWidth="1" />
      <text className={s.tickLabel} x={px(1)} y={floorY + 18} textAnchor="middle">
        2.0 m
      </text>
      <text className={s.tickLabel} x={px(SHOT.distanceM) + 20} y={targetY + 12}>
        <tspan x={px(SHOT.distanceM) + 20}>arrives {descent.toFixed(0)}°</tspan>
        <tspan x={px(SHOT.distanceM) + 20} dy="11">
          below level
        </tspan>
      </text>
    </Figure>
  );
}

// ── Lesson 14.3: speed sag across a burst ───────────────────────────────────

export function FlywheelSagDiagram(): React.JSX.Element {
  const targetRpm = 3000;
  // The lesson's planning assumption: the wheel gives up twice the piece's
  // kinetic energy, with the rest lost to spin, slip, and squashing.
  const taken = 2 * kineticEnergy(0.03, 6.4);
  const light = discInertia(0.1, 0.048);
  const heavy = light + ringInertia(0.2, 0.04);
  const burst = (inertia: number): number[] => {
    const speeds = [targetRpm];
    for (let shot = 0; shot < 3; shot += 1) {
      speeds.push(speedAfterShot(inertia, speeds[speeds.length - 1], taken));
    }
    return speeds;
  };
  const lightBurst = burst(light);
  const heavyBurst = burst(heavy);

  const left = 62;
  const right = 372;
  const top = 22;
  const bottom = 168;
  const minRpm = 1500;
  const x = (index: number): number => left + (index / 3) * (right - left - 20) + 10;
  const y = (rpm: number): number => bottom - ((rpm - minRpm) / (targetRpm - minRpm)) * (bottom - top);
  const line = (speeds: number[]): string =>
    speeds.map((rpm, index) => `${index === 0 ? 'M' : 'L'} ${x(index).toFixed(1)} ${y(rpm).toFixed(1)}`).join(' ');

  return (
    <Figure
      caption="Wheel speed across three shots with no recovery"
      description={`A chart of wheel speed in RPM before and after three shots fired back to back. A light 100 gram wheel falls from 3000 to ${lightBurst[1].toFixed(0)}, ${lightBurst[2].toFixed(0)}, then ${lightBurst[3].toFixed(0)} RPM. The same wheel with a 200 gram ring added falls only to ${heavyBurst[1].toFixed(0)}, ${heavyBurst[2].toFixed(0)}, then ${heavyBurst[3].toFixed(0)} RPM.`}
      viewBox="0 0 400 204"
      legend={[
        {color: BAD, label: '100 g wheel'},
        {color: ACCENT, label: 'Same wheel plus a 200 g ring'},
      ]}
      note="Each shot removes the same energy from either wheel. The heavier wheel holds almost four times as much, so the same withdrawal is a smaller fraction of it. The price is a first spin-up that takes almost four times as long."
    >
      {[1500, 2000, 2500, 3000].map((rpm) => (
        <g key={rpm}>
          <line className={s.grid} x1={left} y1={y(rpm)} x2={right} y2={y(rpm)} />
          <text className={s.tickLabel} x={left - 6} y={y(rpm) + 3} textAnchor="end">
            {rpm}
          </text>
        </g>
      ))}
      <line className={s.axis} x1={left} y1={top - 6} x2={left} y2={bottom} />
      <line className={s.axis} x1={left} y1={bottom} x2={right} y2={bottom} />
      <text className={s.axisLabel} x="14" y="14">
        RPM
      </text>
      {['start', 'after shot 1', 'after shot 2', 'after shot 3'].map((label, index) => (
        <text key={label} className={s.tickLabel} x={x(index)} y={bottom + 14} textAnchor="middle">
          {label}
        </text>
      ))}

      <path d={line(lightBurst)} fill="none" stroke={BAD} strokeWidth="2" />
      <path d={line(heavyBurst)} fill="none" stroke={ACCENT} strokeWidth="2" />
      {lightBurst.map((rpm, index) => (
        <circle key={`light-${index}`} cx={x(index)} cy={y(rpm)} r="3.2" fill={BAD} />
      ))}
      {heavyBurst.map((rpm, index) => (
        <circle key={`heavy-${index}`} cx={x(index)} cy={y(rpm)} r="3.2" fill={ACCENT} />
      ))}
      <text className={s.pointLabel} x={x(3) - 10} y={y(lightBurst[3]) + 13} textAnchor="end">
        {lightBurst[3].toFixed(0)}
      </text>
      <text className={s.pointLabel} x={x(3) - 8} y={y(heavyBurst[3]) + 16} textAnchor="end">
        {heavyBurst[3].toFixed(0)}
      </text>
    </Figure>
  );
}

// ── Lesson 15.1: where the mass is ──────────────────────────────────────────

const LAYOUT: MassPoint[] = [
  {name: 'Drivetrain', massKg: 4.6, xM: 0, zM: 0.05},
  {name: 'Battery', massKg: 0.6, xM: 0.1, zM: 0.2},
  {name: 'Hub and wiring', massKg: 0.5, xM: -0.05, zM: 0.12},
  {name: 'Intake', massKg: 1.2, xM: 0.19, zM: 0.09},
  {name: 'Indexer, feeder', massKg: 0.8, xM: 0.04, zM: 0.22},
  {name: 'Launcher', massKg: 2.3, xM: 0.02, zM: 0.33},
];
const BATTERY_INDEX = 1;
const BATTERY_LOW = {xM: -0.1, zM: 0.06} as const;
const HALF_WHEELBASE_M = 0.168;

export function CenterOfMassDiagram(): React.JSX.Element {
  const lowered = LAYOUT.map((part, index) => (index === BATTERY_INDEX ? {...part, ...BATTERY_LOW} : part));
  const before = centreOfMass(LAYOUT);
  const after = centreOfMass(lowered);
  const beforeTip = tipThresholdG(HALF_WHEELBASE_M - before.xM, before.zM);
  const afterTip = tipThresholdG(HALF_WHEELBASE_M - after.xM, after.zM);

  const scale = 480;
  const midX = 252;
  const floorY = 190;
  const px = (xM: number): number => midX + xM * scale;
  const py = (zM: number): number => floorY - zM * scale;
  const radius = (massKg: number): number => Math.max(8, Math.sqrt(massKg) * 8);
  const frontX = px(HALF_WHEELBASE_M);
  const rearX = px(-HALF_WHEELBASE_M);
  const batteryR = radius(LAYOUT[BATTERY_INDEX].massKg);

  return (
    <Figure
      caption="Side view: the mass of each subsystem and where it sits"
      description={`Side view of a robot with its front to the right. Six subsystems are drawn as numbered circles sized by mass, with a key listing each mass. With the battery mounted high at the front, the combined center of mass is ${(before.xM * 1000).toFixed(0)} mm ahead of center and ${(before.zM * 1000).toFixed(0)} mm up, and the robot tips forward at ${beforeTip.toFixed(2)} g of braking. With the battery moved low and to the rear, the center of mass is ${(after.xM * 1000).toFixed(0)} mm ahead and ${(after.zM * 1000).toFixed(0)} mm up, and the threshold rises to ${afterTip.toFixed(2)} g.`}
      viewBox="0 0 400 212"
      legend={[
        {color: BAD, label: `Battery high: tips at ${beforeTip.toFixed(2)} g`},
        {color: GOOD, label: `Battery low: tips at ${afterTip.toFixed(2)} g`},
      ]}
      note="The robot tips about the front wheel contact when braking. What matters is the slope of the line from that contact to the center of mass: the flatter the line, the harder the robot can brake before the rear wheels lift."
    >
      {LAYOUT.map((part, index) => (
        <text key={part.name} className={s.tickLabel} x="12" y={30 + index * 15}>
          {index + 1}  {part.name}, {part.massKg.toFixed(1)} kg
        </text>
      ))}

      <line className={s.axis} x1="150" y1={floorY} x2="392" y2={floorY} />
      <circle cx={rearX} cy={floorY - 12} r="12" fill="none" stroke={LINE} strokeWidth="1.3" />
      <circle cx={frontX} cy={floorY - 12} r="12" fill="none" stroke={LINE} strokeWidth="1.3" />
      <text className={s.tickLabel} x={frontX} y={floorY + 13} textAnchor="middle">
        front contact
      </text>
      <text className={s.tickLabel} x={rearX} y={floorY + 13} textAnchor="middle">
        rear contact
      </text>

      {LAYOUT.map((part, index) => (
        <g key={part.name}>
          <circle
            cx={px(part.xM)}
            cy={py(part.zM)}
            r={radius(part.massKg)}
            fill={PANEL}
            stroke={index === BATTERY_INDEX ? BAD : ACCENT}
            strokeWidth="1.4"
          />
          <text className={s.tickLabel} x={px(part.xM)} y={py(part.zM) + 3} textAnchor="middle">
            {index + 1}
          </text>
        </g>
      ))}
      {/* The battery in its second position */}
      <circle
        cx={px(BATTERY_LOW.xM)}
        cy={py(BATTERY_LOW.zM)}
        r={batteryR}
        fill={PANEL}
        stroke={GOOD}
        strokeWidth="1.4"
        strokeDasharray="3 3"
      />
      <text className={s.tickLabel} x={px(BATTERY_LOW.xM)} y={py(BATTERY_LOW.zM) + 3} textAnchor="middle">
        {BATTERY_INDEX + 1}
      </text>

      <line x1={frontX} y1={floorY} x2={px(before.xM)} y2={py(before.zM)} stroke={BAD} strokeWidth="1.3" strokeDasharray="4 3" />
      <line x1={frontX} y1={floorY} x2={px(after.xM)} y2={py(after.zM)} stroke={GOOD} strokeWidth="1.3" strokeDasharray="4 3" />
      <circle cx={px(before.xM)} cy={py(before.zM)} r="3.6" fill={BAD} />
      <circle cx={px(after.xM)} cy={py(after.zM)} r="3.6" fill={GOOD} />
      <line x1={px(before.xM) + 5} y1={py(before.zM) - 2} x2="312" y2="112" stroke={MUTED} strokeWidth="1" />
      <text className={s.pointLabel} x="314" y="108">
        <tspan x="314">center</tspan>
        <tspan x="314" dy="12">
          of mass
        </tspan>
      </text>
    </Figure>
  );
}

// ── Lesson 15.3: where a cycle goes ─────────────────────────────────────────

const PHASES = ['Acquire', 'Travel out', 'Align', 'Score', 'Travel back'] as const;
const CYCLE_OPTIONS: {label: string; seconds: number[]}[] = [
  {label: 'Turn to align', seconds: [1.6, 2.4, 1.9, 1.2, 2.4]},
  {label: 'Strafe to align', seconds: [1.6, 2.4, 0.9, 1.2, 2.4]},
];
const PHASE_COLORS = [BLUE, ACCENT, WARN, GOOD, ACCENT];
const DRIVER_PERIOD_S = 120;

export function CycleBreakdownDiagram(): React.JSX.Element {
  const totals = CYCLE_OPTIONS.map((option) => option.seconds.reduce((sum, value) => sum + value, 0));
  const left = 20;
  const scale = 34;
  const summary = CYCLE_OPTIONS.map(
    (option, index) =>
      `${option.label}: ${totals[index].toFixed(1)} seconds per cycle, ${cyclesInPeriod(DRIVER_PERIOD_S, totals[index])} whole cycles in ${DRIVER_PERIOD_S} seconds`,
  ).join('. ');

  return (
    <Figure
      caption="Two example cycles, split into phases"
      description={`Two stacked bars comparing an example scoring cycle driven two ways. ${summary}. The whole difference is in the align phase.`}
      viewBox="0 0 400 156"
      legend={[
        {color: BLUE, label: 'Acquire'},
        {color: ACCENT, label: 'Travel'},
        {color: WARN, label: 'Align'},
        {color: GOOD, label: 'Score'},
      ]}
      note="These are example numbers, not measurements. The point is the method: time each phase separately, because a total hides which phase a design change would shorten."
    >
      {CYCLE_OPTIONS.map((option, row) => {
        const y = 26 + row * 74;
        let cursor = left;
        return (
          <g key={option.label}>
            <text className={s.axisLabel} x={left} y={y - 8}>
              {option.label}
            </text>
            {option.seconds.map((seconds, index) => {
              const width = seconds * scale;
              const x = cursor;
              cursor += width;
              return (
                <g key={PHASES[index]}>
                  <rect
                    x={x + 1}
                    y={y}
                    width={width - 2}
                    height="24"
                    rx="2"
                    fill={PHASE_COLORS[index]}
                    fillOpacity="0.22"
                    stroke={PHASE_COLORS[index]}
                    strokeWidth="1.4"
                  />
                  <text className={s.pointLabel} x={x + width / 2} y={y + 16} textAnchor="middle">
                    {seconds.toFixed(1)}
                  </text>
                </g>
              );
            })}
            <text className={s.pointLabel} x={cursor + 8} y={y + 16}>
              {totals[row].toFixed(1)} s
            </text>
            <text className={s.tickLabel} x={left} y={y + 39}>
              {cyclesInPeriod(DRIVER_PERIOD_S, totals[row])} whole cycles in a {DRIVER_PERIOD_S} s driver period
            </text>
          </g>
        );
      })}
    </Figure>
  );
}
