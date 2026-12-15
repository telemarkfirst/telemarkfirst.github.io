import React from 'react';
import Link from '@docusaurus/Link';
import {
  DRIVEFORGE_LINK_LABELS,
  driveForgeUrl,
  type DriveForgeDestination,
} from '@site/src/telemark/driveforge';
import styles from './DriveForgePanel.module.css';

interface PanelRow {
  term: string;
  detail: string;
  open?: Exclude<DriveForgeDestination, 'home'>;
}

/**
 * What DriveForge does, stated once.
 *
 * Every sentence here is a claim about another site, so the list is kept to
 * what that site has been checked to do. Add a row only after confirming the
 * feature in DriveForge itself.
 */
const ROWS: PanelRow[] = [
  {
    term: 'Run TeamCode on the field',
    detail:
      'A built-in IDE runs real FTC Java OpModes, both OpMode and LinearOpMode, with hardwareMap, gamepad1 and gamepad2, telemetry, motors, servos, and the IMU, on a simulated robot. It has a Driver Station with INIT, START, and STOP, autocomplete, breakpoints and stepping, and zip import and export in the TeamCode/src/main/java layout.',
    open: 'code',
  },
  {
    term: 'Drive and practice',
    detail:
      'Solo practice, drills, challenges, matches against CPU robots, and private rooms with friends. A room has four robot slots and is joined by code or link.',
    open: 'play',
  },
  {
    term: 'Bring your own robot',
    detail:
      'Import your robot from a CAD export out of Onshape, SolidWorks, Fusion, or Inventor.',
  },
  {
    term: 'Controllers',
    detail:
      'Xbox, Logitech F310, PlayStation 4 and 5, Switch Pro, and 8BitDo gamepads, or the keyboard.',
  },
];

const LESSONS: {path: string; label: string}[] = [
  {path: '/mechanical/module-15/simulation-before-metal', label: 'Lesson 15.2: Testing a Design in Simulation'},
  {path: '/mechanical/module-15/cycle-times', label: 'Lesson 15.3: Measuring Cycle Times'},
  {path: '/mechanical/module-15/driver-practice', label: 'Lesson 15.4: Driver Practice'},
  {path: '/docs/unit-13/competition-teleop', label: 'Lesson 13.9: Complete CompetitionTeleOp.java'},
];

export default function DriveForgePanel(): React.JSX.Element {
  return (
    <section className={styles.panel} aria-labelledby="driveforge-heading">
      <h2 className={styles.heading} id="driveforge-heading">
        DriveForge: the full BIOBUZZ field
      </h2>
      <p className={styles.lead}>
        The simulators on this site check one lesson at a time. DriveForge is a
        separate browser simulator for BIOBUZZ, the 2026-27 FTC game, that puts a
        robot on the whole field. It asks you to sign in with Google.
      </p>

      <dl className={styles.rows}>
        {ROWS.map((row) => (
          <div className={styles.row} key={row.term}>
            <dt className={styles.term}>{row.term}</dt>
            <dd className={styles.detail}>
              {row.detail}
              {row.open && (
                <>
                  {' '}
                  <Link className={styles.rowLink} href={driveForgeUrl(row.open)}>
                    {DRIVEFORGE_LINK_LABELS[row.open]}
                  </Link>
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>

      <p className={styles.limit}>
        A simulator is not a robot. It will not show you a loose set screw, a
        battery that sags under load, or a wheel that has worn smooth. Use it to
        compare options, plan routes, and practice, then test the real machine.
      </p>

      <p className={styles.lessons}>
        Where the lessons use it:{' '}
        {LESSONS.map((lesson, index) => (
          <React.Fragment key={lesson.path}>
            {index > 0 && ', '}
            <Link to={lesson.path}>{lesson.label}</Link>
          </React.Fragment>
        ))}
        .
      </p>
    </section>
  );
}
