import { useEffect, useState } from 'react';
import { deviceStatus, prepareDeviceModel, type DeviceStatus, type Mode } from './extract.ts';

/** Shows whether Gemini Nano can run here, offers the one-time download, and picks the mode. */
export function DeviceAi({ mode, onMode, onReady }: { mode: Mode; onMode: (m: Mode) => void; onReady: (ready: boolean) => void }) {
  const [status, setStatus] = useState<DeviceStatus | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    deviceStatus().then((s) => {
      setStatus(s);
      onReady(s === 'available');
      if (s === 'unsupported' || s === 'unavailable') onMode('smart');
    });
  }, [onMode, onReady]);

  const download = async () => {
    setError(null);
    setProgress(0);
    try {
      await prepareDeviceModel((f) => setProgress(f));
      setStatus('available');
      onReady(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The download did not finish.');
    } finally {
      setProgress(null);
    }
  };

  const canRunLocally = status === 'available' || status === 'downloadable' || status === 'downloading';
  return (
    <section className="card device">
      <div className="device-row">
        <div>
          <h2>Your device's AI</h2>
          <p className="muted">
            {status === null && 'Checking Chrome…'}
            {status === 'available' && 'Gemini Nano is ready in this browser. Bills can be read without leaving your device.'}
            {(status === 'downloadable' || status === 'downloading') && 'Chrome can run Gemini Nano here. Download it once (a few minutes), then bills are read on your device.'}
            {status === 'unavailable' && "This device can't run Chrome's built-in AI. Smart mode reads bills with Gemini in the cloud."}
            {status === 'unsupported' && "This browser has no built-in AI. Use Chrome 139+ on a computer, or Smart mode reads bills in the cloud."}
          </p>
        </div>
        {(status === 'downloadable' || status === 'downloading') && progress === null && (
          <button className="secondary" onClick={download}>Download on-device AI</button>
        )}
        {status === 'available' && <span className="pill pill-device">On-device ready</span>}
      </div>
      {progress !== null && (
        <div className="progress" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${Math.round(progress * 100)}%` }} />
          <small>Downloading Gemini Nano… {Math.round(progress * 100)}%</small>
        </div>
      )}
      {error && <p className="error">{error}</p>}
      <div className="segmented" role="radiogroup" aria-label="Where bills are read">
        <button role="radio" aria-checked={mode === 'private'} className={mode === 'private' ? 'on' : ''} disabled={!canRunLocally} onClick={() => onMode('private')}>
          <strong>Private</strong>
          <span>Only on this device. The photo never leaves it.</span>
        </button>
        <button role="radio" aria-checked={mode === 'smart'} className={mode === 'smart' ? 'on' : ''} onClick={() => onMode('smart')}>
          <strong>Smart</strong>
          <span>On this device first; Gemini in the cloud if it can't.</span>
        </button>
      </div>
    </section>
  );
}
