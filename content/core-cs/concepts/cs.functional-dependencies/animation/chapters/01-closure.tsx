'use client';
import { Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   starting columns info · columns added by the closure success
 *   a dependency that holds accent · a dependency that fails / redundancy danger
 */

const COLS = ['sid', 'name', 'cid', 'title', 'grade'];
const ROWS = [
  [1, 'Asha', 'C1', 'Databases', 'A'],
  [1, 'Asha', 'C2', 'Networks', 'B'],
  [2, 'Ravi', 'C1', 'Databases', 'A'],
  [3, 'Asha', 'C2', 'Networks', 'C'],
];

const FDS = [
  { k: 'f1', text: 'sid → name', step: 1 },
  { k: 'f2', text: 'cid → title', step: 3 },
  { k: 'f3', text: '{sid, cid} → grade', step: 3 },
];

interface Chip {
  col: string;
  tone: Tone;
  via?: string;
}

function chips(list: Chip[], y: number, step: number, s: number, first = 0.4) {
  return list.map((ch, i) => (
    <g key={`${ch.col}`}>
      <Box x={200 + i * 150} y={y} w={130} h={52} label={ch.col} mono labelSize="sm" tone={ch.tone} fill="soft" show={s === step} delay={first + i * 0.9} />
      <Label x={200 + i * 150} y={y + 46} size="xs" tone="muted" show={s === step && !!ch.via} delay={first + i * 0.9}>
        {ch.via ?? ''}
      </Label>
    </g>
  ));
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  const rowTone: Record<number, Record<number, Tone>> = {
    1: { 0: 'accent', 1: 'accent' },
    2: { 0: 'danger', 1: 'danger' },
    7: { 0: 'danger', 1: 'danger' },
  };
  const colTone: Record<number, Record<number, Tone>> = {
    1: { 0: 'accent', 1: 'accent' },
    2: { 0: 'danger', 4: 'danger' },
    7: { 1: 'danger' },
  };

  return (
    <>
      <SceneTitle sub="sid = student id · cid = course id">Functional dependencies and closure</SceneTitle>

      <Table x={40} y={150} columns={COLS} colW={[80, 110, 80, 190, 110]} rowH={48} rows={ROWS} highlightRows={rowTone[s] ?? {}} highlightCols={colTone[s] ?? {}} show={s <= 7} />

      {/* dependencies */}
      {FDS.map((f, i) => (
        <Box key={f.k} x={810} y={180 + i * 80} w={300} h={60} label={f.text} mono labelSize="sm" tone="accent" fill="soft" show={s >= f.step && s <= 7} delay={s === f.step ? 1.2 + (i - (f.step === 3 ? 1 : 0)) * 0.6 : 0} glow={(s === 7 && i === 0) || (s === 5)} />
      ))}
      <Box x={810} y={420} w={300} h={60} label="sid ↛ grade" mono labelSize="sm" tone="danger" fill="soft" show={s === 2} delay={1.4} />
      <Label x={810} y={480} size="xs" tone="danger" show={s === 2} delay={1.8}>
        student 1 has an A and a B
      </Label>

      {/* step 4: closure of {sid} */}
      <Label x={60} y={520} size="md" anchor="start" mono weight={650} show={s === 4}>
        {'{sid}⁺'}
      </Label>
      {chips([{ col: 'sid', tone: 'info', via: 'start' }, { col: 'name', tone: 'success', via: 'sid → name' }], 580, 4, s)}
      <Label x={720} y={580} size="sm" tone="muted" wrap={340} show={s === 4} delay={2.4}>
        stuck: no other rule fires without cid
      </Label>
      <Label x={500} y={690} size="sm" tone="danger" show={s === 4} delay={3.2}>
        2 of 5 columns: sid alone is not a key
      </Label>

      {/* step 5: closure of {sid, cid} */}
      <Label x={60} y={520} size="md" anchor="start" mono weight={650} show={s === 5}>
        {'{sid, cid}⁺'}
      </Label>
      {chips(
        [
          { col: 'sid', tone: 'info', via: 'start' },
          { col: 'cid', tone: 'info', via: 'start' },
          { col: 'name', tone: 'success', via: 'sid → name' },
          { col: 'title', tone: 'success', via: 'cid → title' },
          { col: 'grade', tone: 'success', via: 'sid,cid → grade' },
        ],
        580,
        5,
        s,
      )}
      <Box x={500} y={690} w={520} h={56} label="all 5 columns: a super key" labelSize="sm" tone="success" fill="soft" show={s === 5} delay={4.8} glow glowTone="success" />

      {/* step 6: minimal? */}
      {[
        ['{sid}⁺ = {sid, name}', 'not all columns', 'danger'],
        ['{cid}⁺ = {cid, title}', 'not all columns', 'danger'],
        ['{sid, cid}⁺ = every column', 'candidate key', 'success'],
      ].map(([a, b, tone], i) => (
        <g key={a}>
          <Box x={330} y={500 + i * 78} w={520} h={60} label={a} mono labelSize="sm" tone={tone as Tone} fill="soft" show={s === 6} delay={0.4 + i * 0.9} glow={i === 2} glowTone="success" />
          <Label x={800} y={500 + i * 78} size="sm" tone={tone as Tone} show={s === 6} delay={0.8 + i * 0.9}>
            {b}
          </Label>
        </g>
      ))}

      {/* step 7: why it matters */}
      <Label x={500} y={540} size="sm" tone="danger" wrap={800} show={s === 7} delay={1.2}>
        sid → name, but sid is not a key: Asha&apos;s name is stored again for every course she takes
      </Label>
      <Label x={500} y={640} size="sm" tone="success" wrap={800} show={s === 7} delay={2.2}>
        normalization splits the table so each fact is stored once
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        X → Y: rows that agree on X agree on Y. Grow X⁺ by firing rules whose left side you have. Every column reached: super key. No smaller set does it: candidate key.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Grow the closure until a key appears',
  steps: [
    { caption: 'An enrollment table: which student (`sid`) took which course (`cid`), with names, titles and grades. Some columns **pin down** others. A **functional dependency** names that.', duration: 9500 },
    { caption: '**sid → name**, read "sid determines name": any two rows with the same `sid` must have the same `name`. Both rows for student 1 say Asha.', duration: 10000 },
    { caption: '**sid → grade does not hold**: student 1 has an A and a B. Sample rows can **disprove** a dependency like this, but only the meaning of the data can confirm one.', duration: 11000 },
    { caption: 'The rules of this table: a course id fixes its title, **cid → title**, and one student in one course gets one grade, **{sid, cid} → grade**.', duration: 9500 },
    { caption: 'The **closure** of a set of columns, written with a ⁺, is everything it determines. Start with the set and fire every rule whose whole left side you already have. **{sid}⁺** adds name, then gets stuck.', duration: 12500 },
    {
      caption: '**{sid, cid}⁺**: start with both, then name, title and grade join one by one. Every column is reached, so `{sid, cid}` is a **super key**: its values identify a row.',
      duration: 12500,
      checkpoint: {
        prompt: 'Using sid → name, cid → title and {sid, cid} → grade, what does {sid, cid}⁺ contain?',
        options: ['{sid, cid, name}', '{sid, cid, name, title}', 'all five columns'],
        answer: 2,
        explanation: 'sid gives name, cid gives title, and now the whole left side {sid, cid} is present, so grade joins too.',
      },
    },
    { caption: 'Is it **minimal**? Neither half alone reaches every column, so no smaller set works: `{sid, cid}` is a **candidate key**.', duration: 10000 },
    { caption: 'Why it matters: **sid → name** holds but `sid` is not a key, so Asha\'s name repeats for every course. Normalization uses exactly these dependencies to split tables so each fact is stored once.', duration: 12000 },
    { caption: 'The interview answer: X → Y means rows that agree on X agree on Y. The closure X⁺ is found by firing rules until nothing new appears; if it holds every column, X is a super key, and if no smaller subset does, a candidate key.', duration: 12000 },
  ],
  Scene,
});
