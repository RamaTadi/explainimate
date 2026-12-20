'use client';
import { Fragment } from 'react';
import { Arrow, Box, CodeBlock, Label, Meter, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   words ink · the cut sentence warning · the boundary danger
 *   overlapping words accent · a sentence kept whole success
 *   structure-aware splits info · semantic topic shifts success
 * The chunker output is real (size 8, overlap 3); similarity scores are illustrative.
 */

const WORDS = 'New staff get 18 vacation days. Unused days carry over. Laptops are issued on day one.'.split(' ');
const CUT_SENT = new Set([6, 7, 8, 9]); // "Unused days carry over."
const WW = 104;
const wx = (k: number) => 60 + WW / 2 + k * (WW + 8);

// chunk_overlap(doc, 8, 3) → starts 0, 5, 10
const OVERLAP_ROWS = [
  { start: 0, end: 8, y: 270 },
  { start: 5, end: 13, y: 390 },
  { start: 10, end: 16, y: 510 },
];

const SENTS = [
  { t: 'New staff get 18 vacation days.', topic: 'leave' },
  { t: 'Unused days carry over.', topic: 'leave' },
  { t: 'Laptops are issued on day one.', topic: 'kit' },
  { t: 'IT support is open on weekdays.', topic: 'kit' },
];
const SIMS = [0.78, 0.21, 0.69]; // illustrative similarity of neighbouring sentences
const THRESH = 0.5;

function WordRow({ start, end, y, show, accentFirst = 0, tone }: { start: number; end: number; y: number; show: boolean; accentFirst?: number; tone: (i: number) => Tone }) {
  return (
    <>
      {WORDS.slice(start, end).map((w, k) => {
        const i = start + k;
        const t: Tone = k < accentFirst ? 'accent' : tone(i);
        return <Box key={`${y}-${i}`} x={wx(k)} y={y} w={WW} h={50} label={w} labelSize="xs" tone={t} fill={t === 'ink' ? 'surface' : 'soft'} show={show} delay={k * 0.04} />;
      })}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const fixed = c.during(0, 1);

  return (
    <>
      <SceneTitle sub="overlap rescues a cut sentence; boundaries can follow meaning">Where to cut a chunk</SceneTitle>

      {/* fixed-size, 8 words, no overlap */}
      <Label x={60} y={225} anchor="start" size="sm" tone="muted" show={fixed}>chunk 1</Label>
      <WordRow start={0} end={8} y={270} show={fixed} tone={(i) => (s === 1 && CUT_SENT.has(i) ? 'warning' : 'ink')} />
      <Label x={60} y={355} anchor="start" size="sm" tone="muted" show={fixed}>chunk 2</Label>
      <WordRow start={8} end={16} y={400} show={fixed} tone={(i) => (s === 1 && CUT_SENT.has(i) ? 'warning' : 'ink')} />
      <Arrow from={[wx(7) + WW / 2 + 4, 236]} to={[wx(7) + WW / 2 + 4, 304]} head="none" dashed tone="danger" width="bold" show={fixed} delay={0.6} />
      <Label x={wx(7) + WW / 2 - 4} y={320} anchor="end" size="xs" tone="danger" show={fixed} delay={0.8}>cut every 8 words</Label>
      <Box x={500} y={540} w={520} h={60} label="Q: Do unused days carry over?" labelSize="sm" tone="accent" fill="soft" show={s === 1} />
      <Label x={500} y={630} size="sm" tone="warning" wrap={820} show={s === 1} delay={0.5}>The answer is split across two chunks: neither matches well</Label>

      {/* overlap */}
      {OVERLAP_ROWS.map((r, j) => (
        <Fragment key={`ov-${j}`}>
          <Label x={60} y={r.y - 45} anchor="start" size="sm" tone="muted" show={s === 2} delay={j * 0.4}>{`chunk ${j + 1}`}</Label>
          <WordRow start={r.start} end={r.end} y={r.y} show={s === 2} accentFirst={j > 0 ? 3 : 0} tone={(i) => (j === 1 && CUT_SENT.has(i) ? 'success' : 'ink')} />
        </Fragment>
      ))}
      <Box x={(wx(1) + wx(4)) / 2} y={390} w={4 * (WW + 8) + 4} h={68} fill="none" tone="success" glow glowTone="success" show={s === 2} delay={1.4} />
      <Label x={500} y={610} size="sm" tone="accent" wrap={820} show={s === 2} delay={1.6}>each chunk starts 3 words before the last one ended</Label>
      <Label x={500} y={660} size="sm" weight={650} tone="success" wrap={820} show={s === 2} delay={1.9}>&quot;Unused days carry over.&quot; is whole in chunk 2</Label>

      {/* the code and the cost */}
      <CodeBlock
        x={40}
        y={170}
        w={920}
        lineH={38}
        code={'def chunk_overlap(text, size, overlap):\n    words = text.split()\n    step = size - overlap\n    last = max(len(words) - overlap, 1)\n    return [" ".join(words[i:i + size])\n            for i in range(0, last, step)]\n\nfor c in chunk_overlap(doc, 8, 3):\n    print(c)'}
        highlight={[3, 6]}
        show={s === 3}
      />
      <Meter x={60} y={580} w={400} h={20} value={16 / 22} tone="ink" label="no overlap: 2 chunks" valueLabel="16 words" show={s === 3} delay={0.6} />
      <Meter x={540} y={580} w={400} h={20} value={1} tone="accent" label="overlap 3: 3 chunks" valueLabel="22 words" show={s === 3} delay={0.9} />
      <Label x={500} y={670} size="sm" tone="muted" wrap={840} show={s === 3} delay={1.3}>cost: duplicate text, more vectors, near-identical hits</Label>

      {/* structure-aware */}
      <Box x={300} y={430} w={420} h={480} tone="ink" fill="surface" tag="handbook.md" show={s === 4} />
      {[
        { t: '# Leave', y: 250, head: true },
        { t: 'New staff get 18 days.', y: 300 },
        { t: 'Unused days carry over.', y: 340 },
        { t: '# Equipment', y: 450, head: true },
        { t: 'Laptops on day one.', y: 500 },
        { t: 'IT support on weekdays.', y: 540 },
      ].map((l) => (
        <Label key={l.t} x={120} y={l.y} anchor="start" size="sm" mono={l.head} weight={l.head ? 650 : 500} tone={l.head ? 'info' : 'ink'} show={s === 4}>{l.t}</Label>
      ))}
      <Arrow from={[80, 400]} to={[520, 400]} head="none" dashed tone="info" width="bold" show={s === 4} delay={0.6} />
      <Label x={540} y={400} anchor="start" size="sm" tone="info" show={s === 4} delay={0.8}>cut at the heading</Label>
      <Label x={760} y={300} size="sm" tone="muted" wrap={300} show={s === 4} delay={1.2}>{'1. headings\n2. paragraphs\n3. sentences'}</Label>
      <Label x={760} y={520} size="sm" tone="info" wrap={300} show={s === 4} delay={1.6}>then pack pieces up to the size limit</Label>

      {/* semantic */}
      {SENTS.map((t, i) => (
        <Box key={t.t} x={300} y={230 + i * 130} w={460} h={60} label={t.t} labelSize="sm" tone={t.topic === 'leave' ? 'success' : 'info'} fill="soft" show={s === 5} delay={i * 0.15} />
      ))}
      {SIMS.map((v, i) => (
        <Fragment key={`sim-${i}`}>
          <Meter x={600} y={287 + i * 130} w={250} h={16} value={v} tone={v < THRESH ? 'danger' : 'muted'} label="similarity" valueLabel={v.toFixed(2)} show={s === 5} delay={0.8 + i * 0.3} />
        </Fragment>
      ))}
      <Arrow from={[50, 425]} to={[560, 425]} head="none" dashed tone="danger" width="bold" show={s === 5} delay={1.9} />
      <Label x={725} y={680} size="sm" tone="danger" wrap={360} show={s === 5} delay={2.1}>{`below ${THRESH}: topic changed, cut here`}</Label>
      <Label x={300} y={700} size="xs" tone="faint" show={s === 5}>scores illustrative</Label>

      {/* compare */}
      <Table
        columns={['strategy', 'cuts at', 'good', 'watch out']}
        rows={[
          ['fixed-size', 'every N tokens', 'simple, fast', 'slices sentences'],
          ['+ overlap', 'N, shifted back', 'cut text survives', 'duplicates'],
          ['structure', 'headings, paras', 'follows author', 'messy docs'],
          ['semantic', 'topic shifts', 'topic-aware', 'cost, uneven'],
        ]}
        x={40}
        y={220}
        colW={[170, 230, 270, 250]}
        rowH={60}
        highlightRows={{ 2: 'info' }}
        show={s === 6}
      />
      <Label x={500} y={600} size="sm" weight={650} wrap={840} show={s === 6} delay={0.8}>Choose by measuring retrieval on real questions</Label>

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={340} size="md" weight={650} wrap={780} show={c.at(7)}>Overlap saves cut sentences; boundaries can follow meaning</Label>
      <Label x={500} y={450} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        Fixed-size is simple but slices sentences; overlap repeats a few words so they survive. Structure-aware follows headings and paragraphs; semantic cuts where the topic shifts.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Where to cut',
  steps: [
    { caption: 'Three sentences, cut by a **fixed-size** chunker every 8 words. The boundary falls wherever word 8 happens to be, with no idea where a sentence ends.', duration: 10500 },
    { caption: 'Here it lands inside "Unused days | carry over." Half the fact is in chunk 1, half in chunk 2. A question about carry-over matches neither chunk well.', duration: 11000 },
    {
      caption: '**Overlap**: each chunk starts a few words before the previous one ended, here 3. Neighbours now share text, and "Unused days carry over." appears whole in chunk 2.',
      checkpoint: {
        prompt: 'How can we keep a sentence that was cut at a boundary whole, without making chunks bigger?',
        options: ['Let neighbouring chunks share a few words (overlap)', 'Embed each chunk twice', 'Lower the temperature'],
        answer: 0,
        explanation: 'If each chunk starts a little before the previous one ended, text near a boundary appears in both, so a cut sentence survives whole in one of them.',
      },
      duration: 13000,
    },
    { caption: 'In code, the window steps forward by size minus overlap. The cost: the same 16 words are now stored as 22, in 3 vectors instead of 2, and near-identical chunks can crowd the top results. A small overlap, around a tenth of the chunk, is a common start.', duration: 15500 },
    { caption: '**Structure-aware** splitting uses the document\u2019s own boundaries: headings first, then paragraphs, then sentences, packing pieces up to the size limit. Chunks follow the author\u2019s topics; it is the usual default.', duration: 13000 },
    { caption: '**Semantic** chunking embeds every sentence and compares neighbours. Where similarity drops below a threshold, the topic changed, so it cuts there. Topic-aware, but it costs an embedding per sentence and gives uneven sizes (scores illustrative).', duration: 14500 },
    { caption: 'No strategy wins everywhere. Fixed-size is simple, overlap rescues cut text, structure follows the author, semantic follows topics. Pick by measuring how often each finds the right chunk for real questions.', duration: 13000 },
    { caption: 'Interview answer: overlap repeats a few words between neighbouring chunks so a sentence cut at a boundary survives whole, at the cost of duplicates. Fixed-size is simple but slices sentences, structure-aware follows headings and paragraphs, semantic cuts where the topic shifts. Measure to choose.', duration: 15500 },
  ],
  Scene,
});
