import 'server-only';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import manifestJson from '@/generated/manifest.json';
import type { ItemBody, Manifest, ManifestDomain, ManifestItem } from '@/content/schema';

export const manifest = manifestJson as unknown as Manifest;
const byId = new Map(manifest.items.map((i) => [i.id, i]));

export const getItem = (id: string): ManifestItem | undefined => byId.get(id);
export const getDomain = (id: string): ManifestDomain | undefined => manifest.domains.find((d) => d.id === id);
export const domainsFor = (section: 'domains' | 'dsa' | 'thinking') => manifest.domains.filter((d) => d.section === section);
/** Items listed in browse pages: active first; deprecated/merged hidden unless asked. */
export function itemsOf(domain: string, kind: ManifestItem['kind'] | ManifestItem['kind'][], includeRetired = false) {
  const kinds = Array.isArray(kind) ? kind : [kind];
  return manifest.items.filter((i) => i.domain === domain && kinds.includes(i.kind) && (includeRetired || i.status === 'active'));
}

/** Item bodies are read at BUILD time (pages are statically generated). */
export function getBody<T extends ItemBody['kind']>(id: string, kind: T): Extract<ItemBody, { kind: T }> {
  const raw = readFileSync(join(process.cwd(), 'public', 'content', 'items', `${id}.json`), 'utf8');
  const body = JSON.parse(raw) as ItemBody;
  if (body.kind !== kind) throw new Error(`${id} is a ${body.kind}, not a ${kind}`);
  return body as Extract<ItemBody, { kind: T }>;
}

export const lessonMinutes = (i: ManifestItem) => Math.max(1, Math.round((i.lessonDurationMs ?? 0) / 60000));
