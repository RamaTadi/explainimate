'use client';
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { QAttempt, QRecord } from './types';

interface QuizDB extends DBSchema {
  records: { key: string; value: QRecord; indexes: { byDue: string } };
  attempts: { key: string; value: QAttempt; indexes: { byDay: string } };
}

let dbp: Promise<IDBPDatabase<QuizDB>> | null = null;
const db = () =>
  (dbp ??= openDB<QuizDB>('explainimate-quiz', 1, {
    upgrade(d) {
      d.createObjectStore('records', { keyPath: 'id' }).createIndex('byDue', 'due');
      d.createObjectStore('attempts', { keyPath: 'id' }).createIndex('byDay', 'day');
    },
  }));

export async function loadRecords(): Promise<Map<string, QRecord>> {
  const all = await (await db()).getAll('records');
  return new Map(all.map((r) => [r.id, r]));
}

export async function saveAnswer(rec: QRecord, attempt: QAttempt): Promise<void> {
  const d = await db();
  const tx = d.transaction(['records', 'attempts'], 'readwrite');
  await tx.objectStore('records').put(rec);
  await tx.objectStore('attempts').put(attempt);
  await tx.done;
}

export async function loadAttempts(sinceDay: string): Promise<QAttempt[]> {
  return (await db()).getAllFromIndex('attempts', 'byDay', IDBKeyRange.lowerBound(sinceDay));
}

/** Bulk-write records/attempts pulled from the server (newer record wins). */
export async function mergeRemote(records: QRecord[], attempts: QAttempt[]): Promise<void> {
  const d = await db();
  const tx = d.transaction(['records', 'attempts'], 'readwrite');
  const rs = tx.objectStore('records');
  for (const r of records) {
    const cur = await rs.get(r.id);
    if (!cur || cur.last < r.last) await rs.put(r);
  }
  const as = tx.objectStore('attempts');
  for (const a of attempts) await as.put(a);
  await tx.done;
}

export async function loadRecordsSince(iso: string): Promise<QRecord[]> {
  return [...(await loadRecords()).values()].filter((r) => r.last > iso);
}
