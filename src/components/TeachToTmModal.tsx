import { useEffect, useMemo, useRef, useState } from 'react';
import { HERO_PICK_NAMES, heroBanImg, heroPickImg, itemImg } from '../data';
import {
  closeTeachModal,
  confirmTeachCropToTm,
  evaluateRegion,
  useStore,
} from '../store';

export function TeachToTmModal() {
  const s = useStore();
  const target = s.teachTarget;
  const sc = target ? s.scenes.find(x => x.id === target.sceneId) : undefined;
  const reg = sc && target ? sc.regions.find(r => r.id === target.regionId) : undefined;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cropDataUrl, setCropDataUrl] = useState<string | undefined>(undefined);
  const [query, setQuery] = useState('');
  const [chosenName, setChosenName] = useState('Helen');
  const [variantLabel, setVariantLabel] = useState('Helen (720p)');
  const [attachCrop, setAttachCrop] = useState(false);

  const res = reg && sc ? evaluateRegion(reg, sc.id) : null;
  const group = reg?.assetGroup || 'pick';

  // Parse candidate scores from details string (e.g. "detail 19.8 Helen 0.49 | Ryoma 0.46 | Wiro 0.44")
  const detailCandidates = useMemo(() => {
    if (!res?.details) return [];
    const out: { name: string; score: string }[] = [];
    for (const part of res.details.split('|')) {
      const cleaned = part.replace(/^.*?detail\s+[\d.]+\s*/i, '').trim();
      const m = cleaned.match(/([A-Za-z][A-Za-z0-9_' ]*?)\s+(0\.\d+)/);
      if (!m) continue;
      const raw = m[1]!.trim();
      if (!raw || raw.toLowerCase().startsWith('margin')) continue;
      if (!out.some(x => x.name.toLowerCase() === raw.toLowerCase())) {
        out.push({ name: raw, score: m[2]! });
      }
    }
    return out.slice(0, 4);
  }, [res?.details]);

  // Pull drafted team roster from Ban/Pick scene to narrow down character picks
  const draftedTeamHeroes = useMemo(() => {
    if (!reg || group === 'item') return [];
    const bp = s.scenes.find(x => x.id === 'banpick');
    if (!bp) return [];
    const sidePrefix = reg.id.startsWith('red') ? 'red' : reg.id.startsWith('blue') ? 'blue' : '';
    if (!sidePrefix) return [];
    return bp.regions
      .filter(r => r.id.startsWith(sidePrefix) && !r.id.startsWith('ban_'))
      .map(r => evaluateRegion(r, bp.id).reads)
      .filter(v => v && v !== '?' && v !== 'empty');
  }, [s.scenes, reg, group]);

  const overrideVal = target ? s.overrides[`${target.sceneId}:${target.regionId}`] : undefined;

  const catalogNames = useMemo(() => {
    const base =
      group === 'item'
        ? s.tmAssets.filter(a => a.group === 'item').map(a => a.name)
        : HERO_PICK_NAMES;
    const fromTm = s.tmAssets.filter(a => a.group === group).map(a => a.name);
    return Array.from(new Set([...base, ...fromTm]));
  }, [group, s.tmAssets]);

  const filteredNames = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalogNames;
    return catalogNames.filter(n => n.toLowerCase().includes(q));
  }, [catalogNames, query]);

  // Initialize best smart guess when modal opens
  useEffect(() => {
    if (!reg || !sc) return;
    const initialGuess =
      overrideVal ||
      detailCandidates[0]?.name ||
      reg.requireAsset?.name ||
      catalogNames[0] ||
      'Helen';
    setChosenName(initialGuess);
    setVariantLabel(
      reg.lowScoreUntilRefAdded && initialGuess.toLowerCase() === 'helen'
        ? reg.lowScoreUntilRefAdded.refName
        : `${initialGuess} (crop)`,
    );
    setQuery('');
    setAttachCrop(false);
  }, [target?.sceneId, target?.regionId]);

  // Crop the actual region from the SAME frame displayed on canvas (Monitor capture / video / scene image)
  const activeFrameSrc =
    s.useMonitorFrameInEditor && s.frozenMonitorFrameSrc ? s.frozenMonitorFrameSrc : sc?.frameSrc;
  const activeVideoSrc =
    s.useMonitorFrameInEditor && !s.frozenMonitorFrameSrc ? s.frozenMonitorVideoSrc : null;

  useEffect(() => {
    if (!sc || !reg || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const drawWithCoverCrop = (src: CanvasImageSource, natW: number, natH: number) => {
      if (natW <= 0 || natH <= 0) return;
      const targetRatio = 16 / 9;
      const srcRatio = natW / natH;
      let visX = 0;
      let visY = 0;
      let visW = natW;
      let visH = natH;
      if (Math.abs(srcRatio - targetRatio) >= 0.005) {
        if (srcRatio > targetRatio) {
          visW = natH * targetRatio;
          visX = (natW - visW) / 2;
        } else {
          visH = natW / targetRatio;
          visY = (natH - visH) / 2;
        }
      }
      const sx = Math.max(0, visX + ((reg.x - reg.w / 2) / 100) * visW);
      const sy = Math.max(0, visY + ((reg.y - reg.h / 2) / 100) * visH);
      const sw = Math.max(8, Math.min(natW - sx, (reg.w / 100) * visW));
      const sh = Math.max(8, Math.min(natH - sy, (reg.h / 100) * visH));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(src, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      try {
        setCropDataUrl(canvas.toDataURL('image/png'));
      } catch {
        setCropDataUrl(undefined);
      }
    };

    if (activeVideoSrc) {
      const vid = document.createElement('video');
      vid.muted = true;
      vid.playsInline = true;
      vid.crossOrigin = 'anonymous';
      const onSeeked = () => drawWithCoverCrop(vid, vid.videoWidth, vid.videoHeight);
      vid.addEventListener('seeked', onSeeked, { once: true });
      vid.addEventListener(
        'loadeddata',
        () => {
          if (Math.abs(vid.currentTime - s.frozenMonitorVideoTime) > 0.08) {
            vid.currentTime = s.frozenMonitorVideoTime;
          } else {
            drawWithCoverCrop(vid, vid.videoWidth, vid.videoHeight);
          }
        },
        { once: true },
      );
      vid.src = activeVideoSrc;
      return;
    }

    if (!activeFrameSrc) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => drawWithCoverCrop(img, img.naturalWidth, img.naturalHeight);
    img.src = activeFrameSrc;
  }, [
    sc,
    activeFrameSrc,
    activeVideoSrc,
    s.frozenMonitorVideoTime,
    reg?.x,
    reg?.y,
    reg?.w,
    reg?.h,
  ]);

  if (!target || !sc || !reg || !res) return null;

  const previewTargetImg =
    group === 'pick'
      ? heroPickImg(chosenName)
      : group === 'ban'
      ? heroBanImg(chosenName)
      : itemImg(chosenName);

  const selectCandidate = (name: string) => {
    setChosenName(name);
    setVariantLabel(
      reg.lowScoreUntilRefAdded && name.toLowerCase() === 'helen'
        ? reg.lowScoreUntilRefAdded.refName
        : `${name} (720p crop)`,
    );
  };

  return (
    <div className="modal-backdrop" onClick={closeTeachModal}>
      <div className="modal-card" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-hd">
          <div>
            <b>Teach Region Crop to Tournament Manager</b>
            <small className="sub">
              {sc.name} › <code>{reg.id}</code> ({group} bundle)
              {s.useMonitorFrameInEditor && s.frozenMonitorFrameLabel
                ? ` · Source: ${s.frozenMonitorFrameLabel}`
                : ''}
            </small>
          </div>
          <button className="ib" onClick={closeTeachModal} title="Close (Esc)">
            ✕
          </button>
        </div>

        <div className="modal-body">
          {/* Top Comparison Strip: Captured Crop vs Selected Target */}
          <div className="teach-compare">
            <div className="teach-preview-box">
              <small>CAPTURED CROP FROM FRAME</small>
              <canvas
                ref={canvasRef}
                width={96}
                height={96}
                className={`teach-canvas ${reg.shape === 'circle' ? 'circle' : ''}`}
              />
              <code>{res.reads} ({res.score.toFixed(2)})</code>
            </div>

            <div className="teach-arrow">→</div>

            <div className="teach-preview-box">
              <small>TEACH AS TM ASSET</small>
              {attachCrop && cropDataUrl ? (
                <img
                  src={cropDataUrl}
                  alt={chosenName}
                  className={`teach-canvas ${reg.shape === 'circle' ? 'circle' : ''}`}
                />
              ) : previewTargetImg ? (
                <img
                  src={previewTargetImg}
                  alt={chosenName}
                  className={`teach-canvas ${reg.shape === 'circle' ? 'circle' : ''}`}
                  onError={e => {
                    if (cropDataUrl) e.currentTarget.src = cropDataUrl;
                  }}
                />
              ) : (
                <div className="teach-canvas empty-preview">{chosenName.slice(0, 6)}</div>
              )}
              <b style={{ color: 'var(--ok)' }}>{chosenName || '—'}</b>
            </div>
          </div>

          <div className="teach-details">
            Match details: <code>{res.details}</code>
          </div>

          {/* 3-Source Smart Suggestions (Top-K, Drafted Roster, Override) */}
          <div className="teach-suggestions">
            {overrideVal && (
              <div className="sug-row">
                <span className="sug-lbl">From Override:</span>
                <button
                  className={`chip-btn ${chosenName === overrideVal ? 'on' : ''}`}
                  onClick={() => selectCandidate(overrideVal)}
                >
                  {overrideVal}
                </button>
              </div>
            )}

            {detailCandidates.length > 0 && (
              <div className="sug-row">
                <span className="sug-lbl">Top Match Guesses:</span>
                {detailCandidates.map(c => (
                  <button
                    key={c.name}
                    className={`chip-btn ${chosenName.toLowerCase() === c.name.toLowerCase() ? 'on' : ''}`}
                    onClick={() => selectCandidate(c.name)}
                  >
                    {c.name} <small>({c.score})</small>
                  </button>
                ))}
              </div>
            )}

            {draftedTeamHeroes.length > 0 && (
              <div className="sug-row">
                <span className="sug-lbl">Drafted Roster ({reg.id.startsWith('red') ? 'Red' : 'Blue'}):</span>
                {draftedTeamHeroes.map(h => (
                  <button
                    key={h}
                    className={`chip-btn ${chosenName.toLowerCase() === h.toLowerCase() ? 'on' : ''}`}
                    onClick={() => selectCandidate(h)}
                  >
                    {h}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Manual Search & Pick List */}
          <div className="f2" style={{ alignItems: 'start' }}>
            <label className="lbl">
              Confirm Character / Asset Name
              <input
                className="field sm"
                placeholder="Search name..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
              <select
                className="field"
                size={5}
                style={{ height: 112, padding: 4 }}
                value={chosenName}
                onChange={e => selectCandidate(e.target.value)}
              >
                {filteredNames.map(n => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>

            <div className="insp-body" style={{ padding: 0 }}>
              <label className="lbl">
                Custom Name (if unlisted)
                <input
                  className="field sm"
                  value={chosenName}
                  onChange={e => {
                    setChosenName(e.target.value);
                    setVariantLabel(e.target.value ? `${e.target.value} (crop)` : '');
                  }}
                />
              </label>
              <label className="lbl">
                Reference Label Saved in TM
                <input
                  className="field sm"
                  value={variantLabel}
                  onChange={e => setVariantLabel(e.target.value)}
                />
              </label>
              <label className="switch" style={{ marginTop: 4 }}>
                <input
                  type="checkbox"
                  checked={attachCrop}
                  onChange={e => setAttachCrop(e.target.checked)}
                />
                <span>Use captured crop image as tile thumbnail</span>
              </label>
            </div>
          </div>
        </div>

        <div className="modal-foot">
          <button className="btn ghost" onClick={closeTeachModal}>
            Cancel
          </button>
          <button
            className="btn pri"
            disabled={!chosenName.trim() || s.tmLink === 'unlinked'}
            onClick={() =>
              confirmTeachCropToTm(
                sc.id,
                reg.id,
                chosenName,
                variantLabel,
                attachCrop ? cropDataUrl : undefined,
              )
            }
          >
            ✓ Confirm &amp; Save to TM › Asset
          </button>
        </div>
      </div>
    </div>
  );
}
