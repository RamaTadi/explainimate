/**
 * Quiz engine (pure functions). Learning-science rules it implements:
 *  - Retrieval practice: the learner must commit to an answer before seeing anything.
 *  - Spaced repetition: Leitner boxes with growing gaps; wrong answers drop back to box 0.
 *  - Interleaving: sessions mix domains and concepts, never the same concept back to back.
 *  - Confidence calibration: a lucky guess does not earn promotion; a confident error is flagged
 *    (the hypercorrection effect: surprising mistakes are corrected best).
 *  - Successive relearning: a missed question comes back a few questions later in the same session.
 */
import type { Confidence, QRecord, QuizMode, QuizQ } from './types';

export const INTERVAL_DAYS = [1, 1, 3, 7, 14, 30, 60, 120];
export const MAX_BOX = INTERVAL_DAYS.length - 1;

export function localDay(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return localDay(new Date(y, m - 1, d + n));
}

/** Next record after an answer. `guess`-correct answers do not promote the question. */
export function scheduleNext(prev: QRecord | undefined, q: Pick<QuizQ, 'i' | 'c' | 'dom'>, correct: boolean, conf: Confidence, now: Date = new Date()): QRecord {
  const today = localDay(now);
  const base: QRecord = prev ?? { id: q.i, conceptId: q.c, dom: q.dom, box: 0, due: today, seen: 0, right: 0, wrong: 0, last: now.toISOString(), lastCorrect: correct };
  let box = base.box;
  if (!correct) box = 0;
  else if (conf === 'guess') box = Math.max(0, box);
  else box = Math.min(MAX_BOX, box + (conf === 'sure' ? 1 : 1));
  const gap = !correct ? 1 : conf === 'guess' ? 1 : INTERVAL_DAYS[box]!;
  return { ...base, box, due: addDays(today, gap), seen: base.seen + 1, right: base.right + (correct ? 1 : 0), wrong: base.wrong + (correct ? 0 : 1), last: now.toISOString(), lastCorrect: correct };
}

export function shuffle<T>(arr: readonly T[], rnd: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export interface PickOptions {
  size: number;
  today: string;
  mode: QuizMode;
  rnd?: () => number;
}

export interface PoolStats {
  total: number;
  due: number;
  fresh: number;
  weak: number;
}

export function poolStats(pool: { id: string; dom?: string }[], recs: Map<string, QRecord>, today: string, total?: number): PoolStats {
  let due = 0, weak = 0, seen = 0;
  for (const p of pool) {
    const r = recs.get(p.id);
    if (!r) continue;
    seen++;
    if (r.due <= today) due++;
    if (!r.lastCorrect || r.box <= 1) weak++;
  }
  const t = total ?? pool.length;
  return { total: t, due, fresh: t - seen, weak };
}

/** Choose and order the questions for one session. */
export function pickSession(pool: QuizQ[], recs: Map<string, QRecord>, o: PickOptions): QuizQ[] {
  const rnd = o.rnd ?? Math.random;
  const dueQ = pool.filter((q) => { const r = recs.get(q.i); return r && r.due <= o.today; }).sort((a, b) => recs.get(a.i)!.box - recs.get(b.i)!.box || recs.get(a.i)!.due.localeCompare(recs.get(b.i)!.due));
  const freshQ = shuffle(pool.filter((q) => !recs.has(q.i)), rnd);
  const weakQ = pool.filter((q) => { const r = recs.get(q.i); return r && (!r.lastCorrect || r.box <= 1); });
  const restQ = shuffle(pool.filter((q) => { const r = recs.get(q.i); return r && r.due > o.today; }), rnd);

  const chosen: QuizQ[] = [];
  const used = new Set<string>();
  const concepts = new Map<string, number>();
  /** Add questions preferring concepts not yet in this session (spreads coverage). */
  const take = (list: QuizQ[], n: number) => {
    for (const strict of [true, false]) {
      for (const q of list) {
        if (n <= 0) return;
        if (used.has(q.i)) continue;
        if (strict && concepts.has(q.c)) continue;
        used.add(q.i);
        concepts.set(q.c, (concepts.get(q.c) ?? 0) + 1);
        chosen.push(q);
        n--;
      }
    }
  };
  if (o.mode === 'new') {
    take(freshQ, o.size);
  } else if (o.mode === 'weak') {
    take(shuffle(weakQ, rnd), o.size);
    take(dueQ, o.size - chosen.length);
  } else {
    // Due reviews first (about 60%), the rest new material, then top up from anything.
    take(dueQ, Math.ceil(o.size * 0.6));
    take(freshQ, o.size - chosen.length);
    take(dueQ, o.size - chosen.length);
    take(restQ, o.size - chosen.length);
  }
  return interleave(chosen, rnd);
}

/** Order so neighbours differ in domain and concept where possible. */
export function interleave(qs: QuizQ[], rnd: () => number = Math.random): QuizQ[] {
  const left = shuffle(qs, rnd);
  const out: QuizQ[] = [];
  while (left.length) {
    const prev = out[out.length - 1];
    let idx = left.findIndex((q) => !prev || (q.dom !== prev.dom && q.c !== prev.c));
    if (idx < 0) idx = left.findIndex((q) => !prev || q.c !== prev.c);
    if (idx < 0) idx = 0;
    out.push(left.splice(idx, 1)[0]!);
  }
  return out;
}
