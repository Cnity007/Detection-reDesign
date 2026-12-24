import { useEffect, useRef } from 'react';
import {
  addLog,
  bumpMonitorFeed,
  currentTournament,
  emit,
  evaluateRegion,
  finishEditAndResumeDetect,
  getEffectiveActiveScene,
  notify,
  setMockupVideo,
  store,
  switchSceneView,
  useStore,
} from '../store';

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function MonitorPage() {
  const s = useStore();
  const active = getEffectiveActiveScene();
  const sourceScenes =
    s.frozenDuringEdit && s.frozenScenesSnapshot ? s.frozenScenesSnapshot : s.scenes;
  const shownScene =
    (active && sourceScenes.find(x => x.id === active.id)) || sourceScenes[0]!;
  const fileRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const videoElRef = useRef<HTMLVideoElement>(null);
  const tour = currentTournament();

  const resolved = shownScene.regions
    .filter(r => r.visible !== false)
    .map(r => evaluateRegion(r, shownScene.id));

  const defaultScenes = s.scenes.filter(sc => sc.category === 'default');
  const customScenes = s.scenes.filter(sc => sc.category === 'custom');

  const isVideoMode = s.settings.sourceMode === 'video';
  const hasRealVideo = isVideoMode && Boolean(s.videoSrc);

  // Expose live Monitor frame + video capture so Scene Editor opens the exact frame being monitored
  useEffect(() => {
    store.liveMonitorCaptureGetter = () => {
      let capturedDataUrl: string | null = null;
      if (hasRealVideo && videoElRef.current && videoElRef.current.videoWidth > 0) {
        try {
          const v = videoElRef.current;
          const c = document.createElement('canvas');
          c.width = v.videoWidth;
          c.height = v.videoHeight;
          const ctx = c.getContext('2d');
          if (ctx) {
            ctx.drawImage(v, 0, 0, c.width, c.height);
            capturedDataUrl = c.toDataURL('image/jpeg', 0.92);
          }
        } catch {
          capturedDataUrl = null;
        }
      }
      return {
        sceneId: shownScene.id,
        frameSrc: hasRealVideo ? capturedDataUrl : shownScene.frameSrc,
        videoSrc: hasRealVideo ? s.videoSrc : null,
        videoTime: hasRealVideo ? (videoElRef.current?.currentTime ?? s.videoTime) : s.videoTime,
        label: hasRealVideo ? s.videoName : shownScene.name,
      };
    };
  }, [hasRealVideo, shownScene.id, shownScene.name, shownScene.frameSrc, s.videoSrc, s.videoName, s.videoTime]);

  const speedMultiplier = () => {
    if (s.settings.speed === 'Max') return 6;
    return parseFloat(s.settings.speed) || 1;
  };

  // Sync play/pause & playbackRate for uploaded HTML5 <video>
  useEffect(() => {
    const vid = videoElRef.current;
    if (!vid || !hasRealVideo) return;
    vid.playbackRate = Math.min(4, speedMultiplier());
    if (s.videoPlaying) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [hasRealVideo, s.videoPlaying, s.settings.speed, s.videoSrc]);

  // Built-in mockup reel timer when in Video mode without external .mp4 file
  useEffect(() => {
    if (!isVideoMode || hasRealVideo || !s.videoPlaying) return;
    const rate = speedMultiplier();
    const timer = window.setInterval(() => {
      s.videoTime = (s.videoTime + 0.5 * rate) % Math.max(1, s.videoDuration);
      s.frameCount += 1;
      if (s.sceneMode === 'auto') {
        const nextScene =
          s.videoTime < 120 ? 'banpick' : s.videoTime < 690 ? 'gameplay' : 'summary';
        if (s.activeSceneId !== nextScene) {
          switchSceneView(nextScene);
          return;
        }
      }
      emit();
    }, 500);
    return () => window.clearInterval(timer);
  }, [isVideoMode, hasRealVideo, s.videoPlaying, s.settings.speed, s.sceneMode, s.videoDuration]);

  const seekBy = (delta: number) => {
    bumpMonitorFeed();
    if (hasRealVideo && videoElRef.current) {
      const next = Math.max(
        0,
        Math.min(videoElRef.current.duration || s.videoDuration || 9999, videoElRef.current.currentTime + delta),
      );
      videoElRef.current.currentTime = next;
      s.videoTime = next;
      emit();
    } else {
      s.videoTime = Math.max(0, Math.min(s.videoDuration, s.videoTime + delta));
      if (isVideoMode && s.sceneMode === 'auto') {
        s.activeSceneId = s.videoTime < 120 ? 'banpick' : s.videoTime < 690 ? 'gameplay' : 'summary';
      }
      emit();
    }
  };

  const seekAbs = (sec: number) => {
    bumpMonitorFeed();
    if (hasRealVideo && videoElRef.current) {
      videoElRef.current.currentTime = sec;
      s.videoTime = sec;
      emit();
    } else {
      s.videoTime = sec;
      if (isVideoMode && s.sceneMode === 'auto') {
        s.activeSceneId = sec < 120 ? 'banpick' : sec < 690 ? 'gameplay' : 'summary';
      }
      emit();
    }
  };

  const handleUploadFile = (f?: File) => {
    if (!f) return;
    const url = URL.createObjectURL(f);
    if (f.type.startsWith('video/')) {
      setMockupVideo(url, f.name);
    } else {
      shownScene.frameSrc = url;
      shownScene.frameLabel = f.name;
      bumpMonitorFeed();
      notify(`Loaded frame: ${f.name}`);
      emit();
    }
  };

  return (
    <div className="mon-page">
      {/* Urgent Status Banner only if TM link broken */}
      {s.tmLink !== 'linked' && (
        <div className={`banner ${s.tmLink === 'unlinked' ? 'err' : 'warn'}`}>
          <span>
            {s.tmLink === 'unlinked'
              ? '⚠ Tournament Manager not linked — Asset sync paused.'
              : `⚠ Profile mismatch with "${tour.name}" (${s.tmOpenProfile} ≠ ${tour.profileName})`}
          </span>
          <button
            className="btn sm"
            onClick={() => {
              s.tab = 'tm';
              emit();
            }}
          >
            Check TM Link
          </button>
        </div>
      )}

      {/* Freeze Banner when Scene Editor auto-paused Monitor */}
      {s.frozenDuringEdit && (
        <div className="freeze-bar">
          <span>
            ❄ <b>Detection paused &amp; frozen</b> while editing in Scene Editor ({s.frozenAt}) — previous detected values &amp; <code>snapshot.json</code> preserved.
          </span>
          <button className="btn sm pri" onClick={() => finishEditAndResumeDetect()}>
            ▶ Resume Detect (Use Updated Scene)
          </button>
        </div>
      )}

      {/* Essential-Only Monitor Toolbar (Top nav Scene Editor tab is the single Editor entry) */}
      <div className="mon-bar">
        <button
          className={`btn ${s.running ? 'live' : 'pri'}`}
          onClick={() => {
            if (!s.running && s.frozenDuringEdit) {
              finishEditAndResumeDetect();
              return;
            }
            s.running = !s.running;
            addLog(s.running ? 'ok' : 'warn', s.running ? 'Detection started' : 'Detection stopped');
            notify(s.running ? 'Detection running' : 'Detection stopped');
            emit();
          }}
        >
          {s.running ? '■ Stop' : s.frozenDuringEdit ? '▶ Resume' : '▶ Start'}
        </button>

        <div className="seg">
          <button
            aria-pressed={s.settings.sourceMode === 'window'}
            onClick={() => {
              s.settings.sourceMode = 'window';
              s.videoPlaying = false;
              bumpMonitorFeed();
              emit();
            }}
          >
            Window
          </button>
          <button
            aria-pressed={s.settings.sourceMode === 'video'}
            onClick={() => {
              s.settings.sourceMode = 'video';
              bumpMonitorFeed();
              emit();
            }}
          >
            Video
          </button>
        </div>

        <select
          className="field"
          value={s.sceneMode}
          title="Scene mode"
          onChange={e => {
            const v = e.target.value;
            s.sceneMode = v;
            if (v !== 'auto' && v !== 'none') s.activeSceneId = v;
            addLog('info', v === 'auto' ? 'Scene mode: Auto' : `Scene forced: ${v}`);
            emit();
          }}
        >
          <option value="auto">Scene: Auto</option>
          <option value="none">Scene: None (Idle)</option>
          <optgroup label="Default Scenes">
            {defaultScenes.map(sc => (
              <option key={sc.id} value={sc.id}>{sc.name}</option>
            ))}
          </optgroup>
          <optgroup label="Added / Custom Scenes">
            {customScenes.map(sc => (
              <option key={sc.id} value={sc.id}>{sc.name}</option>
            ))}
          </optgroup>
        </select>

        <select
          className="field"
          value={shownScene.id}
          title="Preview sample screen or upload video/screenshot"
          onChange={e => {
            if (e.target.value === '__upload') {
              fileRef.current?.click();
            } else {
              switchSceneView(e.target.value);
            }
          }}
        >
          <optgroup label="Preview Feed (Default)">
            {defaultScenes.map(sc => (
              <option key={sc.id} value={sc.id}>Feed: {sc.name}</option>
            ))}
          </optgroup>
          <optgroup label="Preview Feed (Custom)">
            {customScenes.map(sc => (
              <option key={sc.id} value={sc.id}>Feed: {sc.name}</option>
            ))}
          </optgroup>
          <option value="__upload">Upload screenshot or video (.mp4/.webm)…</option>
        </select>

        <input
          ref={fileRef}
          type="file"
          accept="image/*,video/*"
          hidden
          onChange={e => handleUploadFile(e.target.files?.[0])}
        />
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          hidden
          onChange={e => handleUploadFile(e.target.files?.[0])}
        />

        <div className="sp" />

        <label className="switch">
          <input
            type="checkbox"
            checked={s.debugOverlay}
            onChange={e => {
              s.debugOverlay = e.target.checked;
              emit();
            }}
          />
          <span>Overlay</span>
        </label>

        <label className="switch">
          <input
            type="checkbox"
            checked={s.publish}
            onChange={e => {
              s.publish = e.target.checked;
              addLog('info', `Overlay publish: ${s.publish ? 'ON' : 'OFF'}`);
              emit();
            }}
          />
          <span>Publish</span>
        </label>
      </div>

      {/* Main Clean 16:9 Live Preview */}
      <div className="mon-stage">
        {s.sceneMode !== 'none' ? (
          <div className="mon-canvas">
            {hasRealVideo ? (
              <video
                ref={videoElRef}
                src={s.videoSrc!}
                loop
                muted
                playsInline
                onLoadedMetadata={e => {
                  s.videoDuration = e.currentTarget.duration || 0;
                  if (s.videoTime > 0 && Math.abs(e.currentTarget.currentTime - s.videoTime) > 0.2) {
                    e.currentTarget.currentTime = s.videoTime;
                  }
                  bumpMonitorFeed();
                  emit();
                }}
                onLoadedData={() => {
                  bumpMonitorFeed();
                }}
                onSeeked={() => {
                  bumpMonitorFeed();
                }}
                onTimeUpdate={e => {
                  s.videoTime = e.currentTarget.currentTime;
                  emit();
                }}
              />
            ) : (
              <img src={shownScene.frameSrc} alt={shownScene.name} draggable={false} />
            )}

            {isVideoMode && (
              <div className="vid-badge">
                <span className={`tm-dot ${s.videoPlaying ? 'linked' : 'mismatch'}`} />
                <span>
                  {hasRealVideo ? s.videoName : `MOCKUP REEL · ${shownScene.name}`}
                </span>
                <code>{fmtTime(s.videoTime)}</code>
              </div>
            )}

            {s.debugOverlay &&
              resolved.map(item => {
                const r = item.region;
                return (
                  <div
                    key={r.id}
                    className={`ed-box mon-ro ${r.shape} st-${item.status}`}
                    style={{
                      left: `${r.x - r.w / 2}%`,
                      top: `${r.y - r.h / 2}%`,
                      width: `${r.w}%`,
                      height: `${r.h}%`,
                    }}
                    title={`${r.id} → ${item.reads} (${item.score.toFixed(2)})`}
                  >
                    <span className={`ed-tag st-${item.status}`}>{item.reads}</span>
                  </div>
                );
              })}
          </div>
        ) : (
          <div className="empty-msg">Scene forced to None (Idle). Change Scene mode to Auto.</div>
        )}
      </div>

      {/* Slim Bottom Bar: Live Video playback controls & Video file loader when Video source is selected */}
      <div className="mon-foot">
        {isVideoMode ? (
          <div className="row" style={{ gap: 8, flex: 1, flexWrap: 'nowrap' }}>
            <button className="btn sm" onClick={() => seekBy(-1)}>
              ◀ -1s
            </button>
            <button
              className="btn sm pri"
              onClick={() => {
                s.videoPlaying = !s.videoPlaying;
                emit();
              }}
            >
              {s.videoPlaying ? '⏸ Pause' : '▶ Play'}
            </button>
            <button className="btn sm" onClick={() => seekBy(1)}>
              +1s ▶
            </button>

            <input
              type="range"
              className="vid-scrub"
              min={0}
              max={Math.max(1, Math.floor(s.videoDuration || 100))}
              value={Math.min(Math.floor(s.videoTime), Math.floor(s.videoDuration || 100))}
              onChange={e => seekAbs(Number(e.target.value))}
            />

            <span className="vtime">
              {fmtTime(s.videoTime)} / {fmtTime(s.videoDuration)}
            </span>

            <select
              className="field sm"
              value={s.settings.speed}
              onChange={e => {
                s.settings.speed = e.target.value;
                emit();
              }}
            >
              <option>0.5x</option>
              <option>1x</option>
              <option>2x</option>
              <option>4x</option>
            </select>

            <button className="btn sm ghost" onClick={() => videoInputRef.current?.click()}>
              📹 Load Video…
            </button>
            {hasRealVideo && (
              <button className="btn sm ghost" onClick={() => setMockupVideo(null)}>
                ↺ Mockup
              </button>
            )}
          </div>
        ) : (
          <span className="sub">
            Source: <b>{s.settings.windowTitle}</b> ({s.settings.captureMethod})
          </span>
        )}

        <div className="row" style={{ gap: 10 }}>
          <span className="sub">
            Scene: <b>{shownScene.name}</b> ({s.detectMs.toFixed(1)} ms)
          </span>
          <button
            className="btn sm ghost"
            onClick={() => {
              s.matchId = 'match_' + Date.now().toString().slice(-6);
              addLog('ok', `★ NEW MATCH (${s.matchId})`);
              notify('Started fresh match');
              emit();
            }}
          >
            New Match
          </button>
        </div>
      </div>
    </div>
  );
}
