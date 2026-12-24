import { useRef, useState } from 'react';
import { ASSET_GROUP_META } from '../data';
import {
  createTmTournament,
  currentTournament,
  hasTmAsset,
  setTmLink,
  switchTournament,
  tmAddAsset,
  tmRemoveAsset,
  tmResetAssets,
  useStore,
} from '../store';
import type { AssetGroupId } from '../types';

export function TmPage() {
  const s = useStore();
  const [group, setGroup] = useState<AssetGroupId>('pick');
  const [q, setQ] = useState('');
  const [newAssetName, setNewAssetName] = useState('');
  const [newAssetImg, setNewAssetImg] = useState<string | undefined>(undefined);
  const [newTourName, setNewTourName] = useState('');
  const [newProfName, setNewProfName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const tour = currentTournament();
  const groupItems = s.tmAssets.filter(
    a => a.group === group && (!q.trim() || a.name.toLowerCase().includes(q.trim().toLowerCase())),
  );

  const hasHelen720 = s.tmExtraRefs.includes('Helen (720p)');
  const hasAya = hasTmAsset('pick', 'Aya');
  const hasFlorentino = hasTmAsset('pick', 'Florentino');

  return (
    <div className="page-pad page-fill">
      <div className="tm-top-grid">
        {/* Card 1: TM Link Check */}
        <div className="box">
          <h3>1 · Tournament Manager Link Verification</h3>
          <p className="sub" style={{ margin: '0 0 12px' }}>
            Bundled Detection assets were removed. Detection reads all asset bundles &amp; profiles directly from Tournament Manager.
          </p>

          <div className="check-list">
            <div className={`chk-row ${s.tmLink !== 'unlinked' ? 'pass' : 'fail'}`}>
              <span>{s.tmLink !== 'unlinked' ? '✓' : '✕'}</span>
              <div>
                <b>Tournament Manager IPC Connection</b>
                <small>
                  {s.tmLink !== 'unlinked'
                    ? `Linked to "${tour.name}" via %LOCALAPPDATA%\\NREL\\control\\`
                    : 'Not linked — awaiting Tournament Manager'}
                </small>
              </div>
            </div>
            <div className={`chk-row ${s.tmLink === 'linked' ? 'pass' : 'fail'}`}>
              <span>{s.tmLink === 'linked' ? '✓' : '⚠'}</span>
              <div>
                <b>Profile Match</b>
                <small>
                  {s.tmLink === 'linked'
                    ? `Matched: ${tour.profileName}`
                    : s.tmLink === 'mismatch'
                    ? `TM uses ${tour.profileName}, Detection has ${s.tmOpenProfile}`
                    : 'No profile loaded'}
                </small>
              </div>
            </div>
            <div className={`chk-row ${s.tmLink !== 'unlinked' ? 'pass' : 'fail'}`}>
              <span>{s.tmLink !== 'unlinked' ? '✓' : '✕'}</span>
              <div>
                <b>Synced Asset Bundles ({s.tmLink === 'unlinked' ? 0 : s.tmAssets.length} refs)</b>
                <small>Last sync: {s.tmLastSyncAt}</small>
              </div>
            </div>
          </div>

          <div className="row" style={{ marginTop: 12, gap: 8 }}>
            <button className={`btn sm ${s.tmLink === 'linked' ? 'pri' : ''}`} onClick={() => setTmLink('linked')}>
              Simulate: Linked ✓
            </button>
            <button className={`btn sm ${s.tmLink === 'mismatch' ? 'live' : ''}`} onClick={() => setTmLink('mismatch')}>
              Simulate: Mismatch
            </button>
            <button className={`btn sm ${s.tmLink === 'unlinked' ? 'live' : ''}`} onClick={() => setTmLink('unlinked')}>
              Simulate: Unlinked
            </button>
          </div>
        </div>

        {/* Card 2: Switch or Create Tournament in TM */}
        <div className="box">
          <h3>2 · Tournament &amp; Profile Binding (TM Simulator)</h3>
          <label className="lbl" style={{ marginBottom: 10 }}>
            Active Tournament in Tournament Manager
            <select
              className="field"
              value={s.tmTournamentId}
              onChange={e => switchTournament(e.target.value)}
            >
              {s.tournaments.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.profileName}
                </option>
              ))}
            </select>
          </label>
          <p className="sub" style={{ margin: '0 0 12px' }}>
            Path: <code>{tour.profilePath}</code>
          </p>

          <div style={{ borderTop: '1px solid var(--line)', paddingTop: 10 }}>
            <span className="sub">Create new tournament profile in TM:</span>
            <div className="row" style={{ gap: 6, marginTop: 6 }}>
              <input
                className="field sm"
                placeholder="Tournament name"
                value={newTourName}
                onChange={e => setNewTourName(e.target.value)}
                style={{ flex: 1 }}
              />
              <input
                className="field sm"
                placeholder="profile.json"
                value={newProfName}
                onChange={e => setNewProfName(e.target.value)}
                style={{ width: 130 }}
              />
              <button
                className="btn sm pri"
                onClick={() => {
                  createTmTournament(newTourName, newProfName);
                  setNewTourName('');
                  setNewProfName('');
                }}
              >
                + Create &amp; Link
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Card 3: Interactive Add / Delete Asset Catalog (TM Side -> Syncs to Detection) */}
      <div className="box fill-box">
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
          <div>
            <h3 style={{ margin: 0 }}>3 · Tournament Manager Assets (Add / Delete to test live sync)</h3>
            <span className="sub">
              Adding or deleting any item below simulates editing <b>TM › Detection Asset</b> and triggers <code>reload_assets</code> in Detection immediately.
            </span>
          </div>
          <button className="btn sm ghost" onClick={tmResetAssets}>
            ↺ Restore All Defaults
          </button>
        </div>

        {/* Quick Sync Test Actions + Custom Add Form */}
        <div className="row" style={{ background: '#222', padding: 10, borderRadius: 6, marginBottom: 12, gap: 8 }}>
          <input
            className="field sm"
            placeholder={`New ${group} asset name...`}
            value={newAssetName}
            onChange={e => setNewAssetName(e.target.value)}
            style={{ width: 180 }}
          />
          <button className="btn sm ghost" onClick={() => fileRef.current?.click()}>
            {newAssetImg ? '✓ Image chosen' : 'Choose Image…'}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={e => {
              const f = e.target.files?.[0];
              if (!f) return;
              setNewAssetImg(URL.createObjectURL(f));
              if (!newAssetName.trim()) setNewAssetName(f.name.replace(/\.[^.]+$/, ''));
            }}
          />
          <button
            className="btn sm pri"
            disabled={s.tmLink === 'unlinked' || !newAssetName.trim()}
            onClick={() => {
              tmAddAsset(group, newAssetName.trim(), undefined, newAssetImg);
              setNewAssetName('');
              setNewAssetImg(undefined);
            }}
          >
            + Add to TM &amp; Sync
          </button>

          <span style={{ flex: 1 }} />

          <button
            className={`btn sm ${hasHelen720 ? 'ghost' : 'pri'}`}
            disabled={hasHelen720 || s.tmLink === 'unlinked'}
            onClick={() => tmAddAsset('pick', 'Helen', 'Helen (720p)')}
          >
            {hasHelen720 ? '✓ Helen (720p) Synced' : '+ Add "Helen (720p)" (Fixes 0.49 ?)'}
          </button>
          <button
            className={`btn sm ${hasAya ? 'dng' : 'pri'}`}
            disabled={s.tmLink === 'unlinked'}
            onClick={() => (hasAya ? tmRemoveAsset('pick', 'Aya') : tmAddAsset('pick', 'Aya'))}
          >
            {hasAya ? '✕ Delete Aya' : '+ Restore Aya'}
          </button>
          <button
            className={`btn sm ${hasFlorentino ? 'dng' : 'pri'}`}
            disabled={s.tmLink === 'unlinked'}
            onClick={() =>
              hasFlorentino ? tmRemoveAsset('pick', 'Florentino') : tmAddAsset('pick', 'Florentino')
            }
          >
            {hasFlorentino ? '✕ Delete Florentino' : '+ Restore Florentino'}
          </button>
        </div>

        {/* Group Tabs & Search */}
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
          <div className="row" style={{ gap: 6 }}>
            {ASSET_GROUP_META.map(g => {
              const cnt = s.tmAssets.filter(a => a.group === g.id).length;
              return (
                <button
                  key={g.id}
                  className={`chip-btn ${group === g.id ? 'on' : ''}`}
                  onClick={() => setGroup(g.id)}
                >
                  <span>{g.label}</span>
                  <small>({s.tmLink === 'unlinked' ? 0 : cnt})</small>
                </button>
              );
            })}
          </div>
          <input
            className="search"
            placeholder="Search synced assets..."
            value={q}
            onChange={e => setQ(e.target.value)}
          />
        </div>

        {s.tmLink === 'unlinked' ? (
          <div className="empty-msg">No assets synced because Tournament Manager is unlinked.</div>
        ) : (
          <div className="tm-asset-grid">
            {groupItems.map(item => (
              <div key={item.id} className={`tm-tile ${item.source === 'tm-added' ? 'added' : ''}`}>
                <button
                  className="tile-del"
                  title={`Delete ${item.name} from TM (Detection will update immediately)`}
                  onClick={() => tmRemoveAsset(item.group, item.name)}
                >
                  ×
                </button>
                {item.img ? (
                  <img
                    src={item.img}
                    alt={item.name}
                    onError={e => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <span className="glyph-box">{item.name.slice(0, 6)}</span>
                )}
                <span className="tile-nm" title={item.name}>{item.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
