import { useCallback, useEffect, useState } from 'react';
import { loadV2StaticSnapshot, SnapshotError } from '../staticSnapshot';
import type { V2Evidence, V2Workspace } from '../types';

export type LoadStatus = 'loading' | 'ready' | 'unavailable' | 'invalid';

export interface V2DataState {
  workspace: V2Workspace | null;
  evidence: V2Evidence | null;
  status: LoadStatus;
  errorDetail: string;
  reload: () => void;
}

export function useV2Data(): V2DataState {
  const [workspace, setWorkspace] = useState<V2Workspace | null>(null);
  const [evidence, setEvidence] = useState<V2Evidence | null>(null);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [errorDetail, setErrorDetail] = useState('');
  const [nonce, setNonce] = useState(0);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setErrorDetail('');

    loadV2StaticSnapshot(controller.signal)
      .then(({ workspace: w, evidence: e }) => {
        if (controller.signal.aborted) return;
        setWorkspace(w);
        setEvidence(e);
        setStatus('ready');
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setWorkspace(null);
        setEvidence(null);
        if (err instanceof SnapshotError) {
          setStatus(err.kind);
          setErrorDetail(err.message);
        } else {
          setStatus('unavailable');
          setErrorDetail('Unable to load verified static ContextScout v2.0 snapshot.');
        }
      });

    return () => controller.abort();
  }, [nonce]);

  return { workspace, evidence, status, errorDetail, reload };
}
