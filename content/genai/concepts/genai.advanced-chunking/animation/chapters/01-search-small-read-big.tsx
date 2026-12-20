'use client';
import { Fragment } from 'react';
import { Arrow, Box, CodeBlock, Label, Meter, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the question accent · small child chunks warning · parent sections info
 *   the context blurb success · costs danger
 * Similarity scores and token counts are illustrative; the parent lookup code is real.
 */

const PARENTS = [
  { id: 'leave', title: 'parent: Leave policy', y: 340, h: 250 },
  { id: 'kit', title: 'parent: Equipment', y: 610, h: 190 },
];
const CHILDREN = [
  { id: 'c1', parent: 'leave', t: 'Leave policy.', y: 270, rank: 0 },
  { id: 'c2', parent: 'leave', t: 'New staff get 18 vacation days.', y: 335, rank: 1 },
  { id: 'c3', parent: 'leave', t: 'Unused days carry over for one year.', y: 400, rank: 2 },
  { id: 'c4', parent: 'kit', t: 'Laptops are issued on day one.', y: 585, rank: 0 },
  { id: 'c5', parent: 'kit', t: 'Return them when you leave.', y: 650, rank: 0 },
];
const SX = 250;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const docs = c.during(1, 4);
  const hit = c.during(2, 4);

  return (
    <>
      <SceneTitle sub="search small pieces, hand the model their context">Search small, read big</SceneTitle>

      {/* the tension */}
      <Box x={260} y={260} w={380} h={70} label={'"New staff get 18 days."'} labelSize="sm" tone="warning" fill="soft" tag="small chunk" show={s === 0} />
      <Meter x={90} y={360} w={340} h={18} value={0.9} tone="success" label="matches a question" valueLabel="sharp" show={s === 0} delay={0.4} />
      <Meter x={90} y={440} w={340} h={18} value={0.2} tone="danger" label="context to answer" valueLabel="thin" show={s === 0} delay={0.7} />
      <Box x={740} y={260} w={380} h={70} label="the whole Leave section" labelSize="sm" tone="info" fill="soft" tag="big chunk" show={s === 0} delay={0.3} />
      <Meter x={570} y={360} w={340} h={18} value={0.45} tone="danger" label="matches a question" valueLabel="diluted" show={s === 0} delay={1} />
      <Meter x={570} y={440} w={340} h={18} value={0.9} tone="success" label="context to answer" valueLabel="rich" show={s === 0} delay={1.3} />
      <Label x={500} y={560} size="sm" weight={650} wrap={820} show={s === 0} delay={1.7}>Can we search with small chunks but read big ones?</Label>

      {/* parents and children */}
      {PARENTS.map((p) => (
        <Box key={p.id} x={SX} y={p.y} w={450} h={p.h} tone="info" fill={s === 3 && p.id === 'leave' ? 'soft' : 'surface'} tag={p.title} glow={c.during(3, 4) && p.id === 'leave'} glowTone="info" show={docs} />
      ))}
      {CHILDREN.map((ch, i) => {
        const lit = hit && ch.rank > 0;
        return (
          <Fragment key={ch.id}>
            <Box x={SX} y={ch.y} w={410} h={50} label={ch.t} labelSize="xs" tone="warning" fill={lit ? 'soft' : 'surface'} glow={lit && s === 2} glowTone="warning" show={docs} delay={s === 1 ? 0.3 + i * 0.12 : 0} />
            <Label x={SX + 240} y={ch.y} anchor="start" size="sm" weight={650} tone="warning" show={lit && s === 2} delay={0.9 + ch.rank * 0.3}>{`#${ch.rank}`}</Label>
          </Fragment>
        );
      })}
      <Label x={740} y={330} size="sm" tone="muted" wrap={380} show={s === 1} delay={0.9}>small children (embedded and searched) inside big parents (sent to the model); each child stores its parent id</Label>

      <Box x={740} y={210} w={420} h={60} label="vacation days for new staff?" labelSize="sm" tone="accent" fill="soft" show={hit} />
      {s === 2 && <Travel key="q" path={[[530, 210], [SX + 215, 335]]} tone="accent" label="search" w={90} duration={1} delay={0.3} absorb />}
      <Label x={740} y={330} size="sm" tone="warning" wrap={380} show={s === 2} delay={1.4}>sharp matches: c2 and c3, both small</Label>

      {/* expand to the parent, once */}
      {s === 3 && <Travel key="up" path={[[SX + 225, 340], [560, 480]]} tone="info" label="Leave section" w={160} duration={1.1} delay={0.4} absorb />}
      <Box x={760} y={490} w={400} h={190} tone="info" fill="soft" tag="prompt context: 1 section" show={c.during(3, 4)} delay={s === 3 ? 1.4 : 0} />
      <Label x={760} y={490} size="sm" wrap={360} show={c.during(3, 4)} delay={s === 3 ? 1.6 : 0}>Leave policy. New staff get 18 vacation days. Unused days carry over for one year.</Label>
      <Label x={760} y={300} size="sm" tone="info" wrap={400} show={s === 3} delay={2}>two hits, one parent: send it once</Label>

      {/* the cost */}
      <Meter x={560} y={630} w={380} h={18} value={0.8} tone="danger" label="tokens per hit" valueLabel="higher" show={s === 4} delay={0.3} />
      <Label x={760} y={300} size="sm" tone="danger" wrap={400} show={s === 4} delay={0.6}>cost: every hit brings a whole section into the prompt</Label>

      {/* contextual chunks */}
      <Box x={500} y={250} w={420} h={60} label="vacation days for new staff?" labelSize="sm" tone="accent" fill="soft" show={c.during(5, 6)} />
      <Box x={500} y={s === 6 ? 450 : 380} w={300} h={56} label={'"It is 18 days."'} labelSize="sm" tone="warning" fill="soft" show={c.during(5, 6)} />
      <Meter x={300} y={s === 6 ? 560 : 470} w={400} h={20} value={s === 6 ? 0.81 : 0.35} tone={s === 6 ? 'success' : 'danger'} label="similarity (illustrative)" valueLabel={s === 6 ? '0.81' : '0.35'} show={c.during(5, 6)} delay={0.5} />
      <Label x={500} y={580} size="sm" tone="danger" show={s === 5} delay={0.9}>what is &quot;it&quot;? the vector cannot tell</Label>
      <Box x={500} y={370} w={820} h={70} label="From the ACME handbook, Leave policy: vacation for new staff." labelSize="sm" tone="success" fill="soft" tag="context blurb, prepended before embedding" glow glowTone="success" show={s === 6} />
      <Label x={500} y={650} size="sm" tone="success" wrap={800} show={s === 6} delay={1.1}>blurb + chunk are embedded together: now the vector knows the topic</Label>

      {/* where the blurb comes from */}
      <Box x={270} y={330} w={400} h={120} label="heading path" sub="title + section names" labelSize="sm" tone="success" fill="soft" show={s === 7} />
      <Label x={270} y={440} size="sm" tone="muted" show={s === 7} delay={0.4}>almost free</Label>
      <Box x={730} y={330} w={400} h={120} label="written by an LLM" sub="reads the document, describes the chunk" labelSize="sm" tone="success" fill="soft" show={s === 7} delay={0.3} />
      <Label x={730} y={440} size="sm" tone="danger" wrap={380} show={s === 7} delay={0.7}>one LLM call per chunk at indexing</Label>
      <Label x={500} y={570} size="sm" weight={650} wrap={820} show={s === 7} delay={1.1}>Combine: contextual children for search, parents for reading</Label>

      {/* code */}
      <CodeBlock
        x={40}
        y={170}
        w={920}
        lineH={36}
        code={'parents = {\n    "leave": "Leave policy. New staff get 18 days. ...",\n}\nchildren = [\n    {"id": "c1", "parent": "leave", "text": "..."},\n    {"id": "c2", "parent": "leave", "text": "..."},\n]\nhits = [children[0], children[1]]  # from vector search\n# each parent once, in rank order\nids = dict.fromkeys(h["parent"] for h in hits)\ncontext = [parents[p] for p in ids]  # one section'}
        highlight={[10, 11]}
        show={s === 8}
      />
      <Label x={500} y={640} size="sm" tone="muted" wrap={840} show={s === 8} delay={0.5}>search children, look up parents, keep each parent once</Label>

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(9)} />
      <Label x={500} y={340} size="md" weight={650} wrap={780} show={c.at(9)}>Search small, read big, and give chunks context</Label>
      <Label x={500} y={445} size="sm" tone="muted" wrap={780} show={c.at(9)} delay={0.2}>
        Retrieve small chunks, send their parent sections once each. Prepend a context blurb before embedding so terse chunks stay findable. Verify the gain on a test set.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Search small, read big',
  steps: [
    { caption: 'The chunk-size trade-off again. A **small** chunk matches a question sharply but gives the model little to read. A **big** chunk has the context but its match is diluted. Can we have both?', duration: 12000 },
    { caption: 'Split every document twice. Big **parent** chunks are whole sections; small **child** chunks are a sentence or two, and each child stores its parent\u2019s id.', duration: 11000 },
    { caption: 'Embed and search **only the children**. The question about vacation days matches c2 and c3 sharply, because each is small and about one thing.', duration: 11000 },
    {
      caption: 'Now swap each hit for its **parent** before building the prompt. Both hits belong to the Leave section, so that section is sent **once**. The model reads the full rule, including the carry-over detail.',
      checkpoint: {
        prompt: 'The top two children, c2 and c3, both belong to the Leave section. How many sections should go into the prompt?',
        options: ['One: deduplicate parents', 'Two: one per hit', 'All sections, to be safe'],
        answer: 0,
        explanation: 'Each hit is replaced by its parent, and duplicates are dropped. Sending the same section twice wastes tokens and adds nothing.',
      },
      duration: 14000,
    },
    { caption: 'This is **parent-document retrieval**. The cost is longer prompts: every hit brings a whole section, so keep parents to a section, not a whole document.', duration: 11000 },
    { caption: 'A second problem. A small chunk such as "It is 18 days." never says what "it" is. Its vector cannot tell, so it matches the question weakly (scores illustrative).', duration: 11000 },
    { caption: '**Contextual chunks**: before embedding, prepend a short blurb saying where the chunk comes from and what it is about. Blurb and chunk are embedded together, and the terse chunk becomes findable. This is often called **contextual retrieval**.', duration: 14500 },
    { caption: 'The blurb can be the document title plus the heading path, almost free. Or an LLM reads the whole document and writes it, which costs one call per chunk at indexing time. Combine: contextual children for search, parents for reading.', duration: 14500 },
    { caption: 'Parent lookup in Python: the hits come from vector search over children, `dict.fromkeys` keeps each parent once in rank order, and the parent text becomes the context.', duration: 11000 },
    { caption: 'Interview answer: I search small chunks and send their parent section, deduplicated, so matching is precise and the model still gets context. I prepend a context blurb to each chunk before embedding so terse chunks stay findable. Both cost tokens, so I verify the gain on a retrieval test set.', duration: 15500 },
  ],
  Scene,
});
