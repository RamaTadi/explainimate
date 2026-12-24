'use client';
import { loadAttempts, loadRecordsSince, mergeRemote } from './store';
import type { QAttempt, QRecord } from './types';

const KEY = 'explainimate-quiz-synced';

interface SyncResponse {
  records: QRecord[];
  attempts: QAttempt[];
}

/**
 * Two-way sync with the signed-in account. Sends records changed since the last successful
 * sync (all of them on the first sync), merges the server's copy into this browser.
 * Returns true if the server answered; false (silently) if offline or accounts are off.
 */
export async function syncQuiz(extra?: { record: QRecord; attempt: QAttempt }): Promise<SyncResponse | null> {
  try {
    const started = new Date().toISOString();
    const since = localStorage.getItem(KEY) ?? '';
    const records = await loadRecordsSince(since);
    const sinceDay = since ? since.slice(0, 10) : '0000-00-00';
    const attempts = (await loadAttempts(sinceDay)).filter((a) => a.at > since);
    if (extra) {
      if (!records.some((r) => r.id === extra.record.id)) records.push(extra.record);
      if (!attempts.some((a) => a.id === extra.attempt.id)) attempts.push(extra.attempt);
    }
    let last: SyncResponse | null = null;
    const R = 2500;
    for (let i = 0; i === 0 || i < Math.max(records.length, attempts.length); i += R) {
      const res = await fetch('/api/quiz/sync', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ records: records.slice(i, i + R), attempts: attempts.slice(i, i + R) }),
      });
      if (!res.ok) return null;
      last = (await res.json()) as SyncResponse;
    }
    if (!last) return null;
    await mergeRemote(last.records, last.attempts);
    localStorage.setItem(KEY, started);
    return last;
  } catch {
    return null;
  }
}
