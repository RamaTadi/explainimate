'use client';
import { Arrow, Box, Counter, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   ordinary classes ink · focused helper classes info · a link (dependency) muted
 *   reaching into internals / change ripple danger · contained change success
 */

type Pt = [number, number];
const BEFORE: Record<string, Pt> = { orders: [190, 250], checkout: [810, 250], reports: [190, 580], invoices: [810, 580], utils: [500, 415] };
const AFTER: Record<string, Pt> = { orders: [135, 270], checkout: [375, 270], reports: [615, 270], invoices: [855, 270], tax: [255, 540], csv: [600, 540], email: [850, 540] };
const NAMES: Record<string, string> = { orders: 'Orders', checkout: 'Checkout', reports: 'Reports', invoices: 'Invoices' };

// [from, to, reaches into internals?]
const LINKS_BEFORE: [string, string, boolean][] = [
  ['orders', 'utils', false], ['checkout', 'utils', false], ['reports', 'utils', false], ['invoices', 'utils', false],
  ['orders', 'checkout', true], ['checkout', 'orders', true], ['reports', 'orders', true], ['invoices', 'checkout', true], ['reports', 'invoices', true],
];
// explicit edge-to-edge endpoints, so no arrow crosses a label
const LINKS_AFTER: [Pt, Pt][] = [[[280, 270], [230, 270]], [[150, 305], [235, 500]], [[855, 305], [850, 500]], [[615, 305], [600, 500]]];
// arrows into Utils end at its corners
const UTILS_END: Record<string, Pt> = { orders: [375, 320], checkout: [625, 320], reports: [375, 510], invoices: [625, 510] };
const RIPPLE = ['utils', 'orders', 'checkout', 'invoices'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const before = s <= 2;
  const after = s >= 3 && s <= 4;
  const pos = (k: string) => (before ? BEFORE[k]! : AFTER[k]!);

  return (
    <>
      <SceneTitle sub={before ? 'one grab-bag class, links everywhere' : after ? 'focused classes, few small links' : 'two words to remember'}>Coupling and cohesion</SceneTitle>

      {/* outer classes keep their identity and move between layouts */}
      {Object.keys(NAMES).map((k) => {
        const hit = s === 2 && RIPPLE.includes(k);
        return <Box key={k} x={pos(k)[0]} y={pos(k)[1]} w={before ? 210 : 190} h={70} label={NAMES[k]} labelSize="sm" tone={hit ? 'danger' : 'ink'} glow={hit} glowTone="danger" show={before || after} delay={hit ? 0.8 : 0} />;
      })}

      {/* before: the grab bag */}
      <Box x={500} y={415} w={250} h={190} tone={s === 2 ? 'danger' : 'warning'} glow={s === 2} glowTone="danger" show={before} />
      <Label x={500} y={345} size="sm" weight={650} show={before}>Utils</Label>
      {['send_email()', 'compute_tax()', 'parse_csv()', 'format_date()'].map((m, i) => (
        <Label key={m} x={500} y={385 + i * 36} size="xs" mono tone={s === 2 && i === 1 ? 'danger' : 'muted'} show={before}>{m}</Label>
      ))}
      {LINKS_BEFORE.map(([a, b, inner], i) => (
        <Arrow key={`b${i}`} from={BEFORE[a]!} to={b === 'utils' ? UTILS_END[a]! : BEFORE[b]!} trim={b === 'utils' ? [60, 4] : [52, 60]} bend={inner ? 0.18 : 0} tone={inner ? 'danger' : 'muted'} dashed={inner} show={before && (s >= 1 || !inner)} delay={inner ? 0.4 + i * 0.15 : 0} />
      ))}
      <Label x={500} y={160} size="sm" tone="danger" show={s === 1} delay={1.6}>red link = reads another class's internal fields</Label>
      <Counter x={500} y={690} value={before ? (s >= 1 ? 9 : 4) : 4} size="lg" tone={before ? 'danger' : 'success'} label="links between classes" show={before || s === 3} delay={0.4} />

      {/* after: focused classes */}
      {[['tax', 'Tax', 'tax_for(amount)'], ['email', 'Email', 'send(to, text)'], ['csv', 'CsvReader', 'read(path)']].map(([k, name, m]) => (
        <Box key={k} x={AFTER[k!]![0]} y={AFTER[k!]![1]} w={210} h={80} label={name} sub={m} labelSize="sm" tone={s === 4 && k === 'tax' ? 'success' : 'info'} fill="soft" glow={s === 4 && k === 'tax'} glowTone="success" show={after} delay={0.6} />
      ))}
      {LINKS_AFTER.map(([a, b], i) => (
        <Arrow key={`a${i}`} from={a} to={b} trim={2} tone="muted" show={after} delay={1 + i * 0.2} />
      ))}
      <Label x={500} y={665} size="sm" tone="success" wrap={860} show={s === 4} delay={1}>
        Only Tax changes. Orders still just calls tax_for().
      </Label>

      <Table
        x={60}
        y={170}
        columns={['', 'coupling', 'cohesion']}
        colW={[220, 330, 330]}
        rowH={64}
        rows={[
          ['looks at', 'links between', 'inside one class'],
          ['aim for', 'LOW: few links', 'HIGH: one purpose'],
          ['warning sign', 'reads internals', 'a do-it-all Utils'],
        ]}
        highlightRows={{ 1: 'success' as Tone }}
        show={s === 5}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.6}>
        Coupling is never zero: classes must work together. Keep the links few, small and stable.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 6} delay={0.2}>
        Low coupling, high cohesion: focused classes linked by a few small methods, so a change stays in one place.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Untangle the classes',
  steps: [
    { caption: 'A shop has four classes, and they all lean on one big `Utils` class that sends email, computes tax, parses files and formats dates. Those jobs have nothing in common: `Utils` has **low cohesion**, meaning its parts do not belong together.', duration: 12500 },
    { caption: 'Worse, classes reach into each other\'s **internal fields** (the red links). **Coupling** is how much one class depends on another\'s details. Nine tangled links: this is **high coupling**.', duration: 12000 },
    { caption: 'The tax rule changes. Tax maths lives in `Utils`, but pieces of it were copied into `Orders`, `Checkout` and `Invoices`. The change **ripples**: every red class must be found and edited.', duration: 12000 },
    { caption: 'Untangle it. Split the grab bag into **focused** classes, each with one job: `Tax`, `Email`, `CsvReader`. That is **high cohesion**. Each class is used through one small method, and the links drop to four.', duration: 12500 },
    {
      caption: 'The tax rule changes again. This time only `Tax` is edited. `Orders` still calls `tax_for(amount)` and never notices. The change stays **contained**.',
      duration: 11000,
      checkpoint: {
        prompt: 'In the untangled design the tax rule changes. Which classes must be edited?',
        options: ['Only Tax', 'Tax and Orders', 'Every class that shows a total', 'All seven'],
        answer: 0,
        explanation: 'All tax knowledge lives in Tax, and others only call its small tax_for() method. Its inside can change freely.',
      },
    },
    { caption: 'So: **coupling** looks at the links between classes (keep it low); **cohesion** looks inside one class (keep it high). Coupling is never zero, but the links should be few and stable.', duration: 11000 },
    { caption: 'The interview answer: aim for low coupling and high cohesion. Focused classes that talk through a few small methods keep each change inside one class instead of rippling.', duration: 10000 },
  ],
  Scene,
});
