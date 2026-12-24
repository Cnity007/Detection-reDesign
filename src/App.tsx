import { TeachToTmModal } from './components/TeachToTmModal';
import { DetectedPage } from './pages/DetectedPage';
import { JsonPage } from './pages/JsonPage';
import { LogPage } from './pages/LogPage';
import { MonitorPage } from './pages/MonitorPage';
import { SceneEditorPage } from './pages/SceneEditorPage';
import { SettingsPage } from './pages/SettingsPage';
import { TmPage } from './pages/TmPage';
import { currentTournament, getEffectiveActiveScene, setTab, useStore } from './store';
import type { MainTab } from './types';

const PRIMARY_TABS: { id: MainTab; label: string }[] = [
  { id: 'monitor', label: 'Monitor' },
  { id: 'editor', label: 'Scene Editor' },
  { id: 'detected', label: 'Detected' },
  { id: 'tm', label: 'TM Link & Assets' },
  { id: 'json', label: 'JSON Output' },
  { id: 'log', label: 'Log' },
  { id: 'settings', label: '⚙ Settings' },
];

export function App() {
  const s = useStore();
  const active = getEffectiveActiveScene();
  const tour = currentTournament();
  const defCnt = s.scenes.filter(x => x.category === 'default').length;
  const cusCnt = s.scenes.filter(x => x.category === 'custom').length;

  return (
    <div className="app-top-shell">
      {/* Top Horizontal Navigation (Overlay Studio / ROV Detect style — no left sidebar) */}
      <header className="top-bar">
        <button className="brand-btn" onClick={() => setTab('monitor')}>
          <span className="brand-ico">N</span>
          <b>NREL Detect</b>
        </button>

        <nav className="top-tabs" aria-label="Main navigation">
          {PRIMARY_TABS.map(t => (
            <button
              key={t.id}
              className={`top-tab ${s.tab === t.id ? 'on' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.id === 'tm' && <span className={`tm-dot ${s.tmLink}`} />}
              <span>{t.label}</span>
              {t.id === 'detected' && (
                <small className="tab-badge">
                  {defCnt}+{cusCnt}
                </small>
              )}
            </button>
          ))}
        </nav>

        <div className="sp" />

        {/* Right side: Read-only status pills (all nav buttons live together on the left) */}
        <div className="top-right">
          {s.frozenDuringEdit ? (
            <span
              className="scene-pill frozen"
              title={`Detection paused & snapshot frozen at ${s.frozenAt} while editing`}
            >
              ❄ FROZEN (Edit) · {s.frozenSceneName || active?.name || 'Scene'}
            </span>
          ) : (
            active && (
              <span className={`scene-pill ${active.category}`}>
                {s.running ? `● ${active.name}` : `IDLE · ${active.name}`}
              </span>
            )
          )}

          <div
            className={`tm-pill ${s.tmLink}`}
            title="Tournament Manager link & synced reference status"
          >
            <span className={`tm-dot ${s.tmLink}`} />
            <span>
              {s.tmLink === 'linked'
                ? `${tour.profileName}`
                : s.tmLink === 'mismatch'
                ? 'TM Mismatch'
                : 'TM Unlinked'}
            </span>
            <small>{s.tmLink === 'unlinked' ? '0 refs' : `${s.tmAssets.length} refs`}</small>
          </div>
        </div>
      </header>

      {/* Main Content Area (100% width) */}
      <main className={`main-view ${s.tab === 'editor' || s.tab === 'monitor' || s.tab === 'json' || s.tab === 'log' || s.tab === 'tm' ? 'is-full' : ''}`}>
        {s.tab === 'monitor' && <MonitorPage />}
        {s.tab === 'editor' && <SceneEditorPage />}
        {s.tab === 'detected' && <DetectedPage />}
        {s.tab === 'tm' && <TmPage />}
        {s.tab === 'json' && <JsonPage />}
        {s.tab === 'log' && <LogPage />}
        {s.tab === 'settings' && <SettingsPage />}
      </main>

      {s.teachTarget && <TeachToTmModal />}
      {s.toast && <div className="toast">{s.toast}</div>}
    </div>
  );
}
