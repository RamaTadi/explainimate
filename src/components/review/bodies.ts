'use client';
import type { ItemBody } from '@/content/schema';

const cache = new Map<string, Promise<ItemBody>>();
/** Item bodies are static JSON emitted by the content build (cached by the service worker). */
export function fetchBody(id: string): Promise<ItemBody> {
  let p = cache.get(id);
  if (!p) {
    p = fetch(`/content/items/${encodeURIComponent(id)}.json`).then((r) => {
      if (!r.ok) throw new Error(`Missing content for ${id}`);
      return r.json() as Promise<ItemBody>;
    });
    cache.set(id, p);
    p.catch(() => cache.delete(id));
  }
  return p;
}
