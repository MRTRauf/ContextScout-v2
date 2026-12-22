import type { V2Evidence, V2Workspace } from './types';

const BASE = '/snapshots/v2/';
export const SNAPSHOT_SCHEMA_VERSION = '2.0.0-rc1';
export const SNAPSHOT_REVISION = '4b73468fc5b0f1950f9f66fada70ad3a4f9327cb';
export const MANIFEST_SHA256 = '38b55cf77a1fef8df51774e71e94ec9116fb01bd4dd127774e97479211c8843b';
export const EXPECTED_COUNTS = {"cb900": 124, "cbPreJan900": 72, "devFixtures": 603, "devTrainFixtures": 398, "devValidationFixtures": 205, "profiles": 965, "rbLb900": 94, "rbLbPreJan900": 48, "rwb900": 4} as const;

export class SnapshotError extends Error {
  constructor(
    public kind: 'unavailable' | 'invalid',
    message: string
  ) {
    super(message);
  }
}

function invalid(message: string): never {
  throw new SnapshotError('invalid', message);
}

async function sha256Hex(bytes: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function readSnapshotFile(name: string, signal?: AbortSignal): Promise<ArrayBuffer> {
  let response: Response;
  try {
    response = await fetch(BASE + name, { signal, cache: 'no-cache' });
  } catch {
    throw new SnapshotError('unavailable', 'Verified static snapshot request unavailable.');
  }
  if (!response.ok) {
    throw new SnapshotError('unavailable', `Verified static snapshot file unavailable (HTTP ${response.status}).`);
  }
  if (!response.headers.get('content-type')?.includes('application/json')) {
    invalid('Unexpected snapshot content type.');
  }
  return response.arrayBuffer();
}

function parseJson(bytes: ArrayBuffer): unknown {
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    invalid('Malformed snapshot JSON payload.');
  }
}

interface ManifestEntry {
  bytes: number;
  sha256: string;
}

interface V2SnapshotManifest {
  schemaVersion: string;
  source: string;
  revision: string;
  period: string;
  snapshotDate: string;
  counts: typeof EXPECTED_COUNTS;
  files: Record<'workspace.json' | 'evidence.json', ManifestEntry>;
}

function validateManifest(raw: unknown): V2SnapshotManifest {
  const m = raw as Partial<V2SnapshotManifest>;
  if (
    !m ||
    typeof m !== 'object' ||
    m.schemaVersion !== SNAPSHOT_SCHEMA_VERSION ||
    m.source !== 'StatsBomb Open Data' ||
    m.revision !== SNAPSHOT_REVISION ||
    m.period !== 'Aug 2015-Feb 2016' ||
    JSON.stringify(m.counts) !== JSON.stringify(EXPECTED_COUNTS) ||
    !m.files ||
    Object.keys(m.files).sort().join(',') !== 'evidence.json,workspace.json'
  ) {
    invalid('Snapshot manifest scope or counts mismatch.');
  }
  for (const entry of Object.values(m.files)) {
    if (
      !entry ||
      !Number.isSafeInteger(entry.bytes) ||
      entry.bytes <= 0 ||
      entry.bytes > 5_000_000 ||
      !/^[a-f0-9]{64}$/.test(entry.sha256)
    ) {
      invalid('Snapshot manifest digest entry invalid.');
    }
  }
  return m as V2SnapshotManifest;
}

function validateWorkspace(raw: unknown): V2Workspace {
  if (!raw || typeof raw !== 'object') invalid('Workspace payload invalid.');
  const w = raw as Partial<V2Workspace>;
  if (
    w.schemaVersion !== SNAPSHOT_SCHEMA_VERSION ||
    !Array.isArray(w.profiles) ||
    w.profiles.length !== EXPECTED_COUNTS.profiles ||
    !w.m1ModelBenchmarks?.['RB/LB'] ||
    !w.m1ModelBenchmarks?.['CB'] ||
    w.m2ModelBenchmark?.individualRankingProhibited !== true
  ) {
    invalid('Workspace scientific contract invariants failed.');
  }
  return w as V2Workspace;
}

function validateEvidence(raw: unknown): V2Evidence {
  if (!raw || typeof raw !== 'object') invalid('Evidence payload invalid.');
  const e = raw as Partial<V2Evidence>;
  if (
    e.schemaVersion !== SNAPSHOT_SCHEMA_VERSION ||
    !e.scientificVerdict ||
    e.externalEvaluation?.isl?.verdict !== 'WITHHELD' ||
    e.externalEvaluation?.isl?.currentlyPristine !== false ||
    e.externalEvaluation?.ligue1?.pristine !== false ||
    e.exploratoryEbDiagnostics?.rankingProhibited !== true ||
    e.governance?.asaContributesToV2Display !== false
  ) {
    invalid('Evidence scientific claim invariants failed.');
  }
  return e as V2Evidence;
}

export async function loadV2StaticSnapshot(
  signal?: AbortSignal
): Promise<{ workspace: V2Workspace; evidence: V2Evidence }> {
  const manifestBytes = await readSnapshotFile('manifest.json', signal);
  if ((await sha256Hex(manifestBytes)) !== MANIFEST_SHA256) {
    invalid('Snapshot manifest SHA-256 integrity check failed.');
  }
  const manifest = validateManifest(parseJson(manifestBytes));
  const [wsRaw, evRaw] = await Promise.all(
    (['workspace.json', 'evidence.json'] as const).map(async (name) => {
      const bytes = await readSnapshotFile(name, signal);
      const expected = manifest.files[name];
      if (bytes.byteLength !== expected.bytes || (await sha256Hex(bytes)) !== expected.sha256) {
        invalid(`Snapshot ${name} SHA-256 integrity check failed.`);
      }
      return parseJson(bytes);
    })
  );
  return {
    workspace: validateWorkspace(wsRaw),
    evidence: validateEvidence(evRaw),
  };
}
