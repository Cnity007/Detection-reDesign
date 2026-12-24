import { useState } from 'react';
import { HERO_PICK_NAMES } from '../data';
import {
  addCustomScene,
  deleteCustomScene,
  emit,
  evaluateRegion,
  finishEditAndResumeDetect,
  getEffectiveActiveScene,
  openSceneInEditor,
  openTeachModal,
  setRegionOverride,
  switchSceneView,
  useStore,
} from '../store';
import type { SceneDef } from '../types';

function SceneDetectedCard({
  sc,
  isActive,
  filter,
  query,
}: {
  sc: SceneDef;
  isActive: boolean;
  filter: 'all' | 'ok' | 'unknown' | 'empty';
  query: string;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [editingOverrideId, setEditingOverrideId] = useState<string | null>(null);
  const [ovText, setOvText] = useState('');

  const allResolved = sc.regions.map(r => evaluateRegion(r, sc.id));
  const q = query.trim().toLowerCase();

  const filtered = allResolved.filter(item => {
    if (filter !== 'all') {
      if (filter === 'unknown' && item.status !== 'unknown' && item.status !== 'unlinked') return false;
      if (filter === 'ok' && item.status !== 'ok' && item.status !== 'override') return false;
      if (filter === 'empty' && item.status !== 'empty') return false;
    }
    if (q) {
      const hay = `${item.region.id} ${item.region.output} ${item.reads} ${item.details}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const okCount = allResolved.filter(x => x.status === 'ok' || x.status === 'override').length;
  const unkCount = allResolved.filter(x => x.status === 'unknown' || x.status === 'unlinked').length;
  const empCount = allResolved.filter(x => x.status === 'empty').length;

  return (
    <div className={`box det-box ${isActive ? 'active' : ''} ${sc.category === 'custom' ? 'custom' : ''}`}>
      <div className="det-box-hd" onClick={() => setCollapsed(c => !c)}>
        <div className="row" style={{ gap: 8 }}>
          <span className={`chev ${collapsed ? 'shut' : ''}`}>▾</span>
          <span className={`tag ${sc.category === 'custom' ? 'custom-tag' : ''}`}>
            {sc.category === 'default' ? 'DEFAULT' : 'ADDED / CUSTOM'}
          </span>
          <b style={{ fontSize: 15 }}>{sc.name}</b>
          <code className="phase-pill">phase: {sc.phase}</code>
          {isActive ? <span className="tag win">● ACTIVE</span> : <span className="sub">Standby</span>}
        </div>

        <div className="row" style={{ gap: 8 }} onClick={e => e.stopPropagation()}>
          <span className="st-num ok">{okCount} matched</span>
          {unkCount > 0 && <span className="st-num warn">{unkCount} ?</span>}
          <span className="sub">{empCount} empty</span>
          <span className="sub">· {sc.triggerType} ({sc.triggerSummary})</span>

          <button
            className="btn sm ghost"
            onClick={() => switchSceneView(sc.id)}
          >
            Set Active
          </button>
          <button
            className="btn sm"
            onClick={() => openSceneInEditor(sc.id, sc.regions[0]?.id)}
          >
            ✏ Edit Layers
          </button>
          {sc.category === 'custom' && (
            <button
              className="btn sm dng"
              onClick={() => deleteCustomScene(sc.id)}
              title="Delete custom scene"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {!collapsed && (
        <div style={{ overflowX: 'auto', marginTop: 10 }}>
          {filtered.length === 0 ? (
            <div className="empty-msg">No regions match the current filter.</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Region</th>
                  <th>Type</th>
                  <th>Output</th>
                  <th>Reads</th>
                  <th className="n">Score</th>
                  <th>Details</th>
                  <th>Offset</th>
                  <th>Re-read</th>
                  <th className="n">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => {
                  const r = item.region;
                  const isOvEditing = editingOverrideId === r.id;
                  return (
                    <tr key={r.id}>
                      <td><code>{r.id}</code></td>
                      <td className="sub">{r.kind}</td>
                      <td><code>{r.output}</code></td>
                      <td>
                        {isOvEditing ? (
                          <div className="row" style={{ gap: 4, flexWrap: 'nowrap' }}>
                            <input
                              className="field sm"
                              list="ov-heroes"
                              value={ovText}
                              placeholder="Type value..."
                              onChange={e => setOvText(e.target.value)}
                              style={{ width: 110 }}
                            />
                            <button
                              className="btn sm pri"
                              onClick={() => {
                                setRegionOverride(sc.id, r.id, ovText.trim() || null);
                                setEditingOverrideId(null);
                              }}
                            >
                              Set
                            </button>
                            <button
                              className="btn sm ghost"
                              onClick={() => setEditingOverrideId(null)}
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <span className={`read-cell st-${item.status}`}>
                            {item.thumb && <img src={item.thumb} alt={item.reads} className="mini-thumb" />}
                            <span>{item.reads}</span>
                            {item.status === 'override' && <span className="tag hand">OVERRIDE</span>}
                          </span>
                        )}
                      </td>
                      <td className="n">{item.score > 0 ? item.score.toFixed(2) : '-'}</td>
                      <td className="sub"><code>{item.details}</code></td>
                      <td className="sub">{r.offset}</td>
                      <td className="sub">{r.rematched ? 'yes' : 'cached'}</td>
                      <td className="n">
                        <div className="row" style={{ justifyContent: 'flex-end', gap: 4, flexWrap: 'nowrap' }}>
                          {item.status === 'unknown' && r.kind === 'Icon' && (
                            <button
                              className="btn sm pri"
                              title="Preview cropped region & confirm hero/item name for Tournament Manager"
                              onClick={() => openTeachModal(sc.id, r.id)}
                            >
                              Teach to TM
                            </button>
                          )}
                          {item.status === 'override' ? (
                            <button
                              className="btn sm dng"
                              onClick={() => setRegionOverride(sc.id, r.id, null)}
                            >
                              Clear
                            </button>
                          ) : (
                            <button
                              className="btn sm ghost"
                              onClick={() => {
                                setEditingOverrideId(r.id);
                                setOvText(item.reads === '?' ? '' : item.reads);
                              }}
                            >
                              Override
                            </button>
                          )}
                          <button
                            className="btn sm ghost"
                            onClick={() => openSceneInEditor(sc.id, r.id)}
                          >
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

export function DetectedPage() {
  const s = useStore();
  const active = getEffectiveActiveScene();
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhase, setNewPhase] = useState('custom');

  const scenesSource =
    s.frozenDuringEdit && s.frozenScenesSnapshot ? s.frozenScenesSnapshot : s.scenes;
  const defaultScenes = scenesSource.filter(sc => sc.category === 'default');
  const customScenes = scenesSource.filter(sc => sc.category === 'custom');

  const pickList = (list: SceneDef[]) =>
    s.detectedSelectedSceneId === 'all' ? list : list.filter(sc => sc.id === s.detectedSelectedSceneId);

  const visibleDefault = s.detectedScope === 'custom' ? [] : pickList(defaultScenes);
  const visibleCustom = s.detectedScope === 'default' ? [] : pickList(customScenes);

  return (
    <div className="page-pad">
      <datalist id="ov-heroes">
        {HERO_PICK_NAMES.map(h => (
          <option key={h} value={h} />
        ))}
      </datalist>

      {/* Freeze Status Banner when Monitor paused for Scene Edit */}
      {s.frozenDuringEdit && (
        <div className="freeze-bar" style={{ borderRadius: 8 }}>
          <span>
            ❄ <b>Frozen during Scene Edit ({s.frozenAt})</b> — displaying preserved last detected readings while you modify scenes.
          </span>
          <button className="btn sm ok-btn" onClick={() => finishEditAndResumeDetect()}>
            ▶ Resume Detect with Updated Scene
          </button>
        </div>
      )}

      {/* Trigger Summary + Controls Card */}
      <div className="box" style={{ marginBottom: 16 }}>
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
          <div>
            <h3 style={{ margin: 0 }}>Detected Data (Region Debug Inspector)</h3>
            <span className="sub">
              Replaces Ban/Pick, Gameplay, and Summary tabs — Default scenes and Added/Custom scenes are separated clearly.
            </span>
          </div>
          <button className="btn pri sm" onClick={() => setAddOpen(v => !v)}>
            + Add Custom Scene
          </button>
        </div>

        {addOpen && (
          <div className="row" style={{ background: '#222', padding: 10, borderRadius: 6, marginBottom: 10 }}>
            <b>New Custom Scene:</b>
            <input
              className="field sm"
              placeholder="Scene name (e.g. Rune / Sponsor Banner)"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              style={{ width: 240 }}
            />
            <input
              className="field sm"
              placeholder="phase key"
              value={newPhase}
              onChange={e => setNewPhase(e.target.value)}
              style={{ width: 120 }}
            />
            <button
              className="btn sm pri"
              onClick={() => {
                addCustomScene(newName, newPhase, 'Image');
                setNewName('');
                setAddOpen(false);
              }}
            >
              Create
            </button>
            <button className="btn sm ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
          </div>
        )}

        <div className="row" style={{ gap: 6, marginBottom: 12 }}>
          {scenesSource.map(sc => {
            const isAct = active?.id === sc.id;
            return (
              <button
                key={sc.id}
                className={`chip-btn ${s.detectedSelectedSceneId === sc.id ? 'on' : ''} ${
                  sc.category === 'custom' ? 'custom' : ''
                }`}
                onClick={() => {
                  s.detectedSelectedSceneId = s.detectedSelectedSceneId === sc.id ? 'all' : sc.id;
                  emit();
                }}
              >
                <span className="trig-mini">{sc.category === 'default' ? 'DEF' : 'ADD'}</span>
                <span>
                  {sc.name} {isAct ? '●' : ''}
                </span>
              </button>
            );
          })}
        </div>

        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div className="row" style={{ gap: 8 }}>
            <div className="seg">
              <button
                aria-pressed={s.detectedScope === 'all'}
                onClick={() => {
                  s.detectedScope = 'all';
                  s.detectedSelectedSceneId = 'all';
                  emit();
                }}
              >
                All ({scenesSource.length})
              </button>
              <button
                aria-pressed={s.detectedScope === 'default'}
                onClick={() => {
                  s.detectedScope = 'default';
                  s.detectedSelectedSceneId = 'all';
                  emit();
                }}
              >
                Default ({defaultScenes.length})
              </button>
              <button
                aria-pressed={s.detectedScope === 'custom'}
                onClick={() => {
                  s.detectedScope = 'custom';
                  s.detectedSelectedSceneId = 'all';
                  emit();
                }}
              >
                Added / Custom ({customScenes.length})
              </button>
            </div>

            <div className="seg">
              {(
                [
                  ['all', 'All'],
                  ['ok', 'Matched'],
                  ['unknown', '? Unknown'],
                  ['empty', 'Empty'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  aria-pressed={s.detectedFilter === k}
                  onClick={() => {
                    s.detectedFilter = k;
                    emit();
                  }}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <input
            className="search"
            placeholder="Search region, output, hero..."
            value={s.detectedQuery}
            onChange={e => {
              s.detectedQuery = e.target.value;
              emit();
            }}
            style={{ width: 250 }}
          />
        </div>
      </div>

      {/* Section 1: Default Scenes */}
      {visibleDefault.length > 0 && (
        <div className="det-group">
          <div className="det-grp-title">
            <span className="tag">DEFAULT SCENES</span>
            <span className="sub">Built-in RoV scenes (Ban / Pick, Gameplay, Summary)</span>
          </div>
          {visibleDefault.map(sc => (
            <SceneDetectedCard
              key={sc.id}
              sc={sc}
              isActive={active?.id === sc.id}
              filter={s.detectedFilter}
              query={s.detectedQuery}
            />
          ))}
        </div>
      )}

      {/* Section 2: Added / Custom Scenes */}
      {visibleCustom.length > 0 && (
        <div className="det-group custom-group">
          <div className="det-grp-title">
            <span className="tag custom-tag">ADDED / CUSTOM SCENES</span>
            <span className="sub">
              User-added scenes separated from default scenes ({customScenes.length})
            </span>
          </div>
          {visibleCustom.map(sc => (
            <SceneDetectedCard
              key={sc.id}
              sc={sc}
              isActive={active?.id === sc.id}
              filter={s.detectedFilter}
              query={s.detectedQuery}
            />
          ))}
        </div>
      )}
    </div>
  );
}
