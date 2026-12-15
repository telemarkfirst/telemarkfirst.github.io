import React, {useEffect, useState} from 'react';
import Layout from '@theme/Layout';
import pageStyles from './simulator.module.css';
import AuthenticatedSimulatorNavigator from '../components/AuthenticatedSimulatorNavigator';
import ToolWorkbench from '../components/mechanical/ToolWorkbench';
import DriveForgePanel from '../components/DriveForgePanel';
import {TOOL_CATALOG} from '../components/mechanical/toolCatalog';

type Bench = 'software' | 'mechanical' | 'field';

/** The hash that opens the DriveForge bench, for links from lessons. */
const FIELD_HASH = 'driveforge';

function benchForHash(hash: string): Bench | null {
  const id = hash.replace('#', '');
  if (id === FIELD_HASH) return 'field';
  return TOOL_CATALOG.some((t) => t.id === id) ? 'mechanical' : null;
}

/**
 * Every interactive tool on the site, in one place.
 *
 * The page used to hold only the Java simulator, which meant a student on the
 * mechanical track had no reason to open it. Both benches now live here under
 * the same shell, matching how the two tracks are presented everywhere else.
 *
 * The third bench is not a tool of this site: it describes DriveForge, the
 * full-field simulator the lessons link out to, so a student looking for
 * "the simulator" finds it in the same place as the others.
 */

export default function SimulatorPage(): React.JSX.Element {
  const [bench, setBench] = useState<Bench>(() => {
    if (typeof window === 'undefined') return 'software';
    // Arriving from a lesson's "open in the workbench" link lands on the
    // calculators, not on the Java simulator.
    return benchForHash(window.location.hash) ?? 'software';
  });

  // A lesson link arriving while the page is already open should also switch
  // to the calculators, not leave the visitor on the Java simulator.
  useEffect(() => {
    function onHashChange() {
      const target = benchForHash(window.location.hash);
      if (target) setBench(target);
    }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <Layout title="Tools · Telemark" noFooter>
      <link
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css"
        rel="stylesheet"
      />

      <main className={pageStyles.lp}>
        <section className={pageStyles.section}>
          <h1 className={pageStyles.sectionTitle}>Simulators and calculators</h1>

          <div className={pageStyles.benchTabs} role="tablist" aria-label="Choose a bench">
            {([
              ['software', 'Java simulator'],
              ['mechanical', 'Design calculators'],
              ['field', 'Field practice'],
            ] as [Bench, string][]).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={bench === id}
                className={`${pageStyles.benchTab} ${bench === id ? pageStyles.benchTabActive : ''}`}
                onClick={() => setBench(id)}
              >
                {label}
              </button>
            ))}
          </div>

          {bench === 'software' ? (
            <AuthenticatedSimulatorNavigator
              simulatorId="simulator_page_navigator"
              wrapperClassName={pageStyles.simulatorWrapper}
              toolbarClassName={pageStyles.simulatorToolbar}
              toolbarButtonClassName={pageStyles.simulatorToolbarButton}
            />
          ) : bench === 'mechanical' ? (
            <ToolWorkbench />
          ) : (
            <DriveForgePanel />
          )}
        </section>
      </main>
    </Layout>
  );
}
