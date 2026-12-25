'use client';
import { Fragment } from 'react';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   page content ink · repeated boilerplate danger · mixed-up columns warning
 *   table data info · cleaned text success · metadata accent · web page chrome muted
 * The handbook page is made up for the example.
 */

const PX = 250; // page centre
const RAW: readonly { t: string; kind: 'boiler' | 'cols' | 'table' | 'ok' }[] = [
  { t: 'ACME Handbook', kind: 'boiler' },
  { t: 'Leave policy', kind: 'ok' },
  { t: 'New staff get Unused days', kind: 'cols' },
  { t: '18 days. carry over.', kind: 'cols' },
  { t: 'Plan Days Basic 18 Pro 25', kind: 'table' },
  { t: 'Page 3', kind: 'boiler' },
  { t: 'ACME Handbook', kind: 'boiler' },
];
const rawY = (i: number) => 200 + i * 56;

const WEB = [
  { t: 'menu: Home  Products  Careers', keep: false, h: 50 },
  { t: 'We use cookies [Accept]', keep: false, h: 50 },
  { t: 'Article: Leave policy explained', keep: true, h: 150 },
  { t: 'Ad: Try our new app', keep: false, h: 50 },
  { t: 'footer: Privacy  Terms  Contact', keep: false, h: 50 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const page = c.during(0, 4);
  const rawTone = (k: string): Tone => {
    if (s === 2 && k === 'boiler') return 'danger';
    if (s === 2 && k === 'cols') return 'warning';
    if (s >= 3 && k === 'table') return 'info';
    return 'ink';
  };

  let wy = 200;
  const webY = WEB.map((w) => {
    const y = wy + w.h / 2;
    wy += w.h + 12;
    return y;
  });

  return (
    <>
      <SceneTitle sub="retrieval can only find what loading kept intact">Loading and cleaning documents</SceneTitle>

      {/* the PDF page as a person sees it */}
      <Box x={PX} y={440} w={380} h={540} tone="ink" fill="surface" tag="handbook.pdf, page 3" show={page} />
      <Label x={PX} y={200} size="xs" tone={s === 2 ? 'danger' : 'muted'} show={page}>ACME Handbook</Label>
      <Label x={PX} y={252} size="sm" weight={650} show={page}>Leave policy</Label>
      <Label x={160} y={325} size="sm" tone={s === 2 ? 'warning' : 'ink'} show={page}>{'New staff get\n18 days.'}</Label>
      <Label x={340} y={325} size="sm" tone={s === 2 ? 'warning' : 'ink'} show={page}>{'Unused days\ncarry over.'}</Label>
      <Table columns={['Plan', 'Days']} rows={[['Basic', '18'], ['Pro', '25']]} x={130} y={420} colW={[140, 100]} rowH={46} highlightCols={s >= 3 ? { 1: 'info' } : {}} show={page} />
      <Label x={PX} y={680} size="xs" tone={s === 2 ? 'danger' : 'muted'} show={page}>Page 3</Label>

      {/* naive extraction */}
      {s === 1 && <Travel key="ext" path={[[440, 440], [510, 380]]} tone="warning" label="extract" w={100} duration={0.8} absorb />}
      <Label x={520} y={160} anchor="start" size="xs" tone="faint" show={c.during(1, 3)}>naive text extract</Label>
      {RAW.map((r, i) => (
        <Label key={`raw-${i}`} x={520} y={rawY(i)} anchor="start" size="sm" mono tone={rawTone(r.kind)} show={c.during(1, 3)} delay={s === 1 ? 0.6 + i * 0.2 : 0}>{r.t}</Label>
      ))}
      <Label x={940} y={rawY(0)} anchor="end" size="xs" tone="danger" show={s === 2} delay={0.4}>every page</Label>
      <Label x={940} y={rawY(2) + 28} anchor="end" size="xs" tone="warning" show={s === 2} delay={0.7}>columns mixed</Label>
      <Label x={940} y={rawY(5)} anchor="end" size="xs" tone="danger" show={s === 2} delay={1}>page number</Label>

      {/* the table problem */}
      <Box x={700} y={rawY(4)} w={400} h={50} fill="none" tone="info" glow glowTone="info" show={s === 3} />
      <Label x={720} y={610} size="sm" tone="accent" wrap={420} show={s === 3} delay={0.5}>Q: How many days on the Pro plan?</Label>
      <Label x={720} y={670} size="sm" tone="muted" wrap={420} show={s === 3} delay={0.9}>18 or 25? Column names are gone.</Label>

      {/* fix: rows as labelled text */}
      <Arrow from={[400, 465]} to={[520, 465]} tone="info" show={s === 4} />
      <Box x={730} y={420} w={400} h={56} label="Plan: Basic, Days: 18" labelSize="sm" mono tone="success" fill="soft" show={s === 4} delay={0.4} />
      <Box x={730} y={496} w={400} h={56} label="Plan: Pro, Days: 25" labelSize="sm" mono tone="success" fill="soft" glow glowTone="success" show={s === 4} delay={0.7} />
      <Label x={730} y={600} size="sm" tone="success" wrap={400} show={s === 4} delay={1.1}>each row is a complete fact, even alone in a chunk</Label>

      {/* fix: drop repeated boilerplate */}
      <CodeBlock
        x={40}
        y={170}
        w={920}
        lineH={36}
        code={'from collections import Counter\n\npages = [\n    "ACME Handbook\\nNew staff get 18 days.\\nPage 1",\n    "ACME Handbook\\nUnused days carry over.\\nPage 2",\n]\nlines = [ln for p in pages for ln in p.split("\\n")]\ncounts = Counter(lines)\nclean = [ln for ln in lines\n         if counts[ln] < len(pages)\n         and not ln.startswith("Page ")]\nprint(clean)\n# [\'New staff get 18 days.\', \'Unused days carry over.\']'}
        highlight={[10, 11]}
        highlightTone="success"
        show={s === 5}
      />
      <Label x={500} y={705} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.5}>a line on every page is boilerplate, not content</Label>

      {/* web pages */}
      {WEB.map((w, i) => (
        <Fragment key={w.t}>
          <Box x={280} y={webY[i]!} w={440} h={w.h} label={w.t} labelSize="sm" tone={w.keep ? 'ink' : 'muted'} fill={w.keep ? 'surface' : 'soft'} dashed={!w.keep} show={s === 6} delay={i * 0.12} />
          <Label x={520} y={webY[i]!} anchor="start" size="xs" tone={w.keep ? 'success' : 'danger'} show={s === 6} delay={0.9 + i * 0.12}>{w.keep ? 'keep' : 'drop'}</Label>
        </Fragment>
      ))}
      {s === 6 && <Travel key="art" path={[[500, webY[2]!], [700, webY[2]!]]} tone="success" label="main text" w={120} duration={0.9} delay={1.8} absorb />}
      <Box x={820} y={webY[2]!} w={200} h={150} label="article" sub="+ headings" labelSize="sm" tone="success" fill="soft" show={s === 6} delay={2.6} />

      {/* clean output with metadata */}
      <Box x={500} y={300} w={800} h={130} tone="success" fill="soft" tag="clean chunk-ready text" show={s === 7} />
      <Label x={500} y={300} size="sm" wrap={740} show={s === 7}>Leave policy. New staff get 18 days. Unused days carry over. Plan: Pro, Days: 25.</Label>
      {['source: handbook.pdf', 'page: 3', 'section: Leave policy'].map((m, i) => (
        <Box key={m} x={215 + i * 285} y={440} w={272} h={52} label={m} labelSize="xs" mono tone="accent" fill="soft" show={s === 7} delay={0.6 + i * 0.25} />
      ))}
      <Label x={500} y={540} size="sm" tone="muted" wrap={800} show={s === 7} delay={1.5}>metadata lets answers cite the page and lets search filter by it</Label>
      <Label x={500} y={620} size="sm" weight={650} wrap={800} show={s === 7} delay={2}>Then read a sample of the cleaned text yourself</Label>

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={340} size="md" weight={650} wrap={780} show={c.at(8)}>Clean text in, good retrieval out</Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(8)} delay={0.2}>
        Drop repeated headers, footers and page numbers, keep reading order and headings, write table rows as labelled text, strip web page chrome, keep metadata.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Clean text in',
  steps: [
    { caption: 'A handbook page as a person sees it: a header, a heading, two columns of text, a small table and a page number. Easy to read. Now a RAG system must turn it into plain text.', duration: 11500 },
    { caption: 'A PDF stores text as pieces placed on the page, not as paragraphs. A naive extract pulls them out in a stream, and the result looks like this.', duration: 10000 },
    { caption: 'Three problems. The **header and page number** repeat on every page, sometimes in the middle of a sentence. The **two columns** are read line by line, so their sentences interleave.', duration: 12500 },
    {
      caption: 'The worst one: the **table** became "Plan Days Basic 18 Pro 25". Asked "how many days on the Pro plan?", nothing ties 18 to Basic or 25 to Pro any more: the column names are cut off from the numbers.',
      checkpoint: {
        prompt: 'The table came out as "Plan Days Basic 18 Pro 25". What has been lost?',
        options: ['Nothing: every word and number is still there', 'Which number belongs to which plan and column', 'Only the formatting, which does not matter'],
        answer: 1,
        explanation: 'The words survive but the structure does not: a reader, or a retriever, can no longer tell which value goes with which header.',
      },
      duration: 15000,
    },
    { caption: 'Fix tables by writing **each row as labelled text**: "Plan: Pro, Days: 25". Every row is now a complete fact, and it still makes sense if it lands alone in a small chunk.', duration: 12000 },
    { caption: 'Fix boilerplate by dropping lines that appear on every page, plus page numbers. A few lines of Python do it; real extractors also follow the layout to keep columns in reading order.', duration: 12000 },
    { caption: 'Web pages have their own junk: menus, cookie banners, ads and footer links. Keep the main article and its headings, drop the rest.', duration: 10000 },
    { caption: 'The output: clean text plus **metadata**, such as source, page and section. Metadata lets answers cite where a fact came from and lets search filter by it. Before indexing everything, read a sample yourself.', duration: 13000 },
    { caption: 'Interview answer: I turn every source into clean text with metadata: drop repeated headers, footers and page numbers, keep reading order and headings, write table rows as labelled text, strip page chrome. Retrieval can only find what loading kept intact.', duration: 14000 },
  ],
  Scene,
});
