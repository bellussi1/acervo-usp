import type { RawCatalog } from '../types';
import { buildCatalogData, type CatalogWorkerPayload } from './catalogBuilder';

export type WorkerResponse =
  | { ok: true; payload: CatalogWorkerPayload }
  | { ok: false; error: string };

self.onmessage = async (event: MessageEvent<{ url: string }>) => {
  try {
    const res = await fetch(event.data.url);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const raw: RawCatalog = await res.json();
    const payload = buildCatalogData(raw);
    const msg: WorkerResponse = { ok: true, payload };
    (self as unknown as Worker).postMessage(msg, [payload.sortedOrder.buffer]);
  } catch (err) {
    const msg: WorkerResponse = {
      ok: false,
      error: err instanceof Error ? err.message : 'Worker error',
    };
    self.postMessage(msg);
  }
};
