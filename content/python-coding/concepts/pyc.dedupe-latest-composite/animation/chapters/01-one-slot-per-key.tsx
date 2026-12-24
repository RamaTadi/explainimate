'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: events ink · the event being read accent · kept / stored success · late older event danger
 */

const CODE = 'def latest_events(events):\n    latest = {}\n    for e in events:\n        key = (e["user_id"], e["event_type"])\n        old = latest.get(key)\n        if old is None or e["ts"] > old["ts"]:\n            latest[key] = e\n    return list(latest.values())';
const EVENTS: [number, string, string][] = [
  [1, 'click', '09:05'],
  [2, 'click', '09:10'],
  [1, 'buy', '09:12'],
  [1, 'click', '09:20'],
  [2, 'click', '09:08'],
];
const K1 = '(1, "click")';
const K2 = '(2, "click")';
const K3 = '(1, "buy")';
const LATEST: Record<number, [string, string][]> = {
  0: [],
  1: [[K1, '09:05']],
  2: [[K1, '09:05'], [K2, '09:10']],
  3: [[K1, '09:05'], [K2, '09:10'], [K3, '09:12']],
  4: [[K1, '09:20'], [K2, '09:10'], [K3, '09:12']],
};
const SLOT = [0, 1, 2, 0, 1];
const MSG = [
  'no entry for this key: store it',
  'other user, other key: store it',
  'other event type: a new key',
  '09:20 is later than 09:05: replace it',
  '09:08 is earlier than 09:10: keep the old one',
];
const TY = 462;
const RH = 43;
const LX = 520;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const i = s - 1;
  const running = c.during(1, 5);
  const late = s === 5;
  const end = s >= 6;
  const latest = c.pick(LATEST);
  const slot = SLOT[i] ?? 0;
  const evHl: Record<number, Tone> = running ? { [i]: late ? 'danger' : 'accent' } : end ? { 1: 'success', 2: 'success', 3: 'success' } : {};
  const outHl: Record<number, Tone> = end ? { 0: 'success', 1: 'success', 2: 'success' } : running ? { [slot]: 'success' } : {};
  const mid = (k: number) => TY + RH * (k + 1) + RH / 2;

  return (
    <>
      <SceneTitle sub="one record per (user_id, event_type), the newest one">Keep the latest event</SceneTitle>
      <CodeBlock x={40} y={125} w={720} lineH={31} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [4, 5, 6, 7], 5: [4, 5, 6], 6: [8], 7: [] })} />

      <Table columns={['user_id', 'event_type', 'ts']} colW={[115, 155, 110]} rowH={RH} x={40} y={TY} label="events" rows={EVENTS} highlightRows={evHl} dimRows={running ? [0, 1, 2, 3, 4].filter((k) => k < i) : end ? [0, 4] : []} />
      <Table columns={['key', 'ts of stored event']} colW={[205, 235]} rowH={RH} x={LX} y={TY} label="latest" rows={latest} rowKeys={latest.map(([k, t]) => k + t)} highlightRows={outHl} stagger={0} delay={c.during(1, 4) ? 1.5 : 0} />
      {running && <Travel key={`t${s}`} path={[[330, mid(i)], [LX + 270, mid(slot)]]} label={EVENTS[i]?.[2]} tone={late ? 'danger' : 'accent'} delay={0.5} duration={1.1} absorb />}

      <Label key={`m${s}`} x={LX} y={690} anchor="start" size="sm" tone={late ? 'danger' : 'success'} wrap={440} show={running} delay={1.5}>{MSG[i] ?? ''}</Label>
      <Label x={LX} y={690} anchor="start" size="sm" tone="success" weight={650} wrap={440} show={end}>5 events in, 3 records out</Label>
    </>
  );
}

export default defineChapter({
  title: 'Keep the latest event per user and event type',
  steps: [
    { caption: 'Five events, with `ts` as the timestamp (the time it happened). For each pair of user and event type, keep only the **newest** event.' },
    { caption: 'Build a **composite key**: one key made of several fields, here the tuple `(1, "click")`. The dictionary `latest` has no entry for it, so store the event.' },
    { caption: 'User 2 also clicked. A different user makes a different key, so it gets its own entry.', duration: 6500 },
    { caption: 'User 1 again, but this time a `"buy"`. The pair is new, so it is stored too.', duration: 6500 },
    {
      caption: '`(1, "click")` already has an event from 09:05. The new one is from 09:20, which is later, so it **replaces** the old one.',
      checkpoint: {
        prompt: 'The next event is user 1, click, 09:20. latest already holds a 09:05 event for (1, "click"). What happens?',
        options: ['A fourth entry is added', 'It replaces the 09:05 event', 'It is ignored'],
        answer: 1,
        explanation: 'The key exists, and "09:20" > "09:05" is True, so the entry for that key is overwritten.',
      },
    },
    { caption: 'The trap: this event arrives **last** but happened at 09:08, before the stored 09:10. The `>` test rejects it. Code that always overwrites would keep the wrong one.', duration: 11000 },
    { caption: 'Return the stored events, without their keys. Five events became three records, one per pair.', duration: 6500 },
    { caption: 'In the interview: one pass and one dictionary lookup per event, so **O(n)** time for n events. The memory grows with the number of **different keys**, not with the number of events.' },
  ],
  Scene,
});
