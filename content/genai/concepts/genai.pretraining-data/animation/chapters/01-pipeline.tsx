'use client';
import { Arrow, Box, Label, Meter, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pipeline stage at work accent · kept text info · removed text danger
 *   masked personal data warning · final training mix success
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 * The documents, the "data kept" fractions and the mix shares are illustrative.
 */

const STAGES = ['raw web crawl', 'extract text', 'remove duplicates', 'quality filter', 'privacy filter', 'training mix'];
const SY = (i: number) => 205 + i * 82;

interface Doc {
  id: string;
  text: string;
  masked?: string;
  x: number;
  y: number;
  out?: number; // step at which it is removed
  why?: string;
  mask?: number; // step at which it is masked
}
const DOCS: Doc[] = [
  { id: 'a', text: 'Photosynthesis turns sunlight into sugar.', x: 500, y: 240 },
  { id: 'b', text: 'Home | About | Login | Cart', x: 810, y: 240, out: 1, why: 'menu text, not content' },
  { id: 'c', text: 'Photosynthesis turns sunlight into sugar.', x: 500, y: 380, out: 2, why: 'exact copy of another page' },
  { id: 'd', text: 'BUY CHEAP PILLS!!! CLICK NOW!!!', x: 810, y: 380, out: 3, why: 'spam: low quality' },
  { id: 'e', text: 'Email me: jane@example.com', masked: 'Email me: [EMAIL]', x: 500, y: 520, mask: 4 },
  { id: 'f', text: 'def add(a, b): return a + b', x: 810, y: 520 },
];
const BIN: [number, number] = [655, 660];

// share of the raw crawl still kept after each stage (illustrative)
const KEPT = [1, 0.8, 0.55, 0.25, 0.24, 0.24];

const MIX: [string, number, Tone][] = [
  ['filtered web text', 0.7, 'info'],
  ['code', 0.15, 'success'],
  ['books and papers', 0.15, 'warning'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const docsOn = s <= 4;
  const mix = s === 5;
  const problems = s === 6;
  const card = s === 7;
  const stage = Math.min(s, 5);

  return (
    <>
      <SceneTitle sub="crawl, clean, dedupe, filter, mix">Where pretraining text comes from</SceneTitle>

      {/* the pipeline, top to bottom */}
      <Place opacity={card || problems ? 0.2 : 1}>
        {STAGES.map((st, i) => {
          const done = i < stage;
          const now = i === stage;
          return (
            <g key={st}>
              <Box x={150} y={SY(i)} w={230} h={56} label={st} labelSize="sm" tone={now ? (i === 5 ? 'success' : 'accent') : done ? 'muted' : 'faint'} fill={now ? 'soft' : 'surface'} glow={now} glowTone={i === 5 ? 'success' : 'accent'} opacity={i <= stage ? 1 : 0.35} />
              {i < 5 && <Arrow from={[150, SY(i) + 30]} to={[150, SY(i + 1) - 30]} tone="faint" draw={false} />}
            </g>
          );
        })}
        <Meter x={35} y={700} w={230} h={14} value={KEPT[stage]!} tone="info" label="data kept" valueLabel={`${Math.round(KEPT[stage]! * 100)}%`} duration={0.8} delay={0.9} />
        <Label x={35} y={734} anchor="start" size="xs" tone="faint">
          illustrative share of the raw crawl
        </Label>
      </Place>

      {/* sample documents */}
      {docsOn &&
        DOCS.map((d) => {
          if (d.out !== undefined && s > d.out) return null;
          const removing = d.out === s;
          const masked = d.mask !== undefined && s >= d.mask;
          const tone: Tone = removing ? 'danger' : masked ? 'warning' : 'info';
          return (
            <Place key={d.id} opacity={removing ? 0.25 : 1} delay={removing ? 1.4 : 0}>
              <Box x={d.x} y={d.y} w={290} h={96} tone={tone} fill="soft" glow={removing || d.mask === s} glowTone={tone} />
              <Label x={d.x} y={d.y} size="sm" tone="ink" mono={d.id === 'f'} wrap={260}>
                {masked ? d.masked! : d.text}
              </Label>
            </Place>
          );
        })}
      {docsOn &&
        DOCS.filter((d) => d.out === s).map((d) => (
          <g key={`why${d.id}`}>
            <Label x={d.x} y={d.y - 64} size="xs" tone="danger" weight={650} delay={0.3}>
              {d.why!}
            </Label>
            <Travel path={[[d.x, d.y + 48], [d.x, BIN[1] - 40], [BIN[0], BIN[1] - 40], [BIN[0], BIN[1]]]} tone="danger" w={22} h={22} duration={1} delay={0.7} absorb />
          </g>
        ))}
      {docsOn && s === 4 && (
        <Label x={500} y={456} size="xs" tone="warning" weight={650} delay={0.3}>
          personal data masked
        </Label>
      )}
      <Place show={s >= 1 && docsOn}>
        <Box x={BIN[0]} y={BIN[1]} w={260} h={56} label="discarded" labelSize="sm" tone="danger" dashed fill="none" />
      </Place>

      {/* the training mix */}
      <Place show={mix} delay={0.3}>
        <Label x={380} y={250} anchor="start" size="sm" weight={650}>
          Share of the final training mix (illustrative)
        </Label>
        {MIX.map(([name, v, tone], i) => (
          <Meter key={name} x={380} y={340 + i * 100} w={540} h={22} value={mix ? v : 0} tone={tone} label={name} valueLabel={`${Math.round(v * 100)}%`} duration={0.9} delay={0.5 + i * 0.3} />
        ))}
        <Label x={650} y={650} size="sm" tone="muted" wrap={560} delay={1.6}>
          builders choose the shares: more code makes a better coder
        </Label>
      </Place>

      {/* problems that survive filtering */}
      <Place show={problems} delay={0.2}>
        {(
          [
            ['bias', 'the web over-represents some views and languages'],
            ['contamination', 'test questions leak into training text, inflating scores'],
            ['copyright and consent', 'who allowed this text to be used?'],
            ['knowledge cutoff', 'the data stops at a date; later facts are unknown'],
          ] as const
        ).map(([t, d], i) => (
          <g key={t}>
            <Box x={640} y={230 + i * 120} w={600} h={96} tone="danger" fill="soft" delay={0.2 + i * 0.25} />
            <Label x={370} y={212 + i * 120} anchor="start" size="sm" weight={650} tone="danger" delay={0.2 + i * 0.25}>
              {t}
            </Label>
            <Label x={370} y={250 + i * 120} anchor="start" size="xs" tone="ink" delay={0.2 + i * 0.25}>
              {d}
            </Label>
          </g>
        ))}
      </Place>

      <Place show={card} delay={0.3}>
        <Box x={500} y={430} w={840} h={270} tone="ink" fill="surface" />
        <Label x={110} y={335} anchor="start" size="sm" weight={650}>
          Pretraining data in one breath
        </Label>
        <Label x={110} y={390} anchor="start" size="sm" tone="info">
          sources: web crawl, code, books, papers
        </Label>
        <Label x={110} y={440} anchor="start" size="sm" tone="accent">
          clean: extract, dedupe, quality and privacy filters
        </Label>
        <Label x={110} y={490} anchor="start" size="sm" tone="success">
          mix: choose how much of each source to use
        </Label>
        <Label x={110} y={540} anchor="start" size="sm" tone="danger">
          the model learns whatever survives, flaws included
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'From web crawl to training mix',
  steps: [
    { caption: 'Pretraining needs trillions of tokens, and most of them come from a **web crawl**: a program that downloads billions of public pages. Raw pages are messy. Here are six, the kind you really find.', duration: 10000 },
    { caption: 'Stage 1, **extract text**: strip the page down to its main text. Navigation menus, ads and buttons are not language worth learning, so they go.', duration: 8500 },
    {
      caption: 'Stage 2, **remove duplicates**: the same article appears on many sites. Exact and near-identical copies are dropped, keeping one.',
      checkpoint: {
        prompt: 'Why throw away a second copy of a perfectly good page?',
        options: ['It wastes storage, nothing more', 'Repeated text gets memorised word for word and wastes training compute', 'Duplicates cannot be tokenized'],
        answer: 1,
        explanation: 'Seeing the same text many times pushes the model to memorise it instead of learning general patterns, and every repeat costs compute that new text could have used.',
      },
      duration: 10500,
    },
    { caption: 'Stage 3, **quality filter**: simple rules (too short, too many symbols, repeated lines) plus a small model trained to recognise well-written text throw out spam and junk. This removes the most data.', duration: 10500 },
    { caption: 'Stage 4, **privacy and safety filter**: personal data such as emails and phone numbers is masked, and toxic text is removed. The model can only repeat what it was shown.', duration: 9500 },
    { caption: 'Finally the **training mix**: the cleaned sources are combined in chosen shares. Builders tune these shares on purpose, for example adding more code to get a better coding model.', duration: 10000 },
    { caption: 'Filtering cannot fix everything. **Bias**, **contamination** (test questions leaking into training data, so scores look better than they are), unclear **copyright**, and a **knowledge cutoff** all survive into the model.', duration: 12000 },
    { caption: 'Interview answer: pretraining data is mostly a web crawl plus code and books, cleaned by text extraction, deduplication and quality and privacy filters, then mixed in chosen shares. Quality matters because the model learns whatever survives.', duration: 11000 },
  ],
  Scene,
});
