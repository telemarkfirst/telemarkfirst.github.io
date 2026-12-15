/**
 * Where DriveForge lives.
 *
 * DriveForge is a separate site: a browser FTC BIOBUZZ simulator with a Java
 * IDE. Every link Telemark makes to it reads from this file, so a move to a
 * new address is a change to one line.
 *
 * The origin is copied from `SITE_ORIGIN` in DriveForge's own
 * `shared/site-origins.ts`. That file notes the address has been renamed
 * before, which is the reason nothing else in this repository spells it out.
 *
 * This module has no imports because `docusaurus.config.ts` loads it in Node
 * for the footer link.
 */
export const DRIVEFORGE_ORIGIN = 'https://driveforge.srivibhavp.workers.dev';

/** The parts of DriveForge that lessons send a student to. */
export const DRIVEFORGE_PATHS = {
  home: '/',
  /** The Java IDE and Driver Station. */
  code: '/code',
  /** Solo practice, drills, challenges, CPU matches, and private rooms. */
  play: '/play',
} as const;

export type DriveForgeDestination = keyof typeof DRIVEFORGE_PATHS;

export function driveForgeUrl(destination: DriveForgeDestination = 'home'): string {
  return `${DRIVEFORGE_ORIGIN}${DRIVEFORGE_PATHS[destination]}`;
}

/** Link text for each destination, shared by the lesson callout and the Tools page. */
export const DRIVEFORGE_LINK_LABELS: Record<DriveForgeDestination, string> = {
  home: 'Open DriveForge',
  code: 'Open the DriveForge IDE',
  play: 'Open DriveForge practice',
};
