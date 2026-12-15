import React from 'react';
import Link from '@docusaurus/Link';
import {
  DRIVEFORGE_LINK_LABELS,
  driveForgeUrl,
  type DriveForgeDestination,
} from '@site/src/telemark/driveforge';
import styles from './TryInDriveForge.module.css';

/**
 * A lesson callout that sends the student to DriveForge with a task.
 *
 * Telemark's own simulators check one lesson's code against one rubric.
 * DriveForge is a separate site with a full BIOBUZZ field, so the callout has
 * to say three things a bare link would not: what to do there, what the result
 * cannot tell you, and that it is another site with its own sign-in.
 *
 * `limit` is required on purpose. The site's rule is that a simulator is not a
 * robot, and a callout that only sells the tool would break it.
 */
export default function TryInDriveForge({
  open = 'code',
  limit,
  children,
}: {
  /** Which part of DriveForge the link opens. */
  open?: DriveForgeDestination;
  /** What this exercise cannot tell the student about a real robot. */
  limit: string;
  /** The task, written as lesson prose. */
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <aside className={styles.wrap} aria-label="Try it in DriveForge">
      <p className={styles.eyebrow}>Try it in DriveForge</p>
      <div className={styles.task}>{children}</div>
      <p className={styles.limit}>
        <strong>What it cannot tell you.</strong> {limit}
      </p>
      <p className={styles.footerRow}>
        <span>DriveForge is a separate site. It asks you to sign in with Google.</span>
        <Link href={driveForgeUrl(open)}>{DRIVEFORGE_LINK_LABELS[open]}</Link>
      </p>
    </aside>
  );
}
