'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   city of a row: Pune accent · Goa info · Delhi success
 *   narrow links muted · wide (shuffle) links warning · partitions ink
 */

type City = 'P' | 'G' | 'D';
const TONE: Record<City, Tone> = { P: 'accent', G: 'info', D: 'success' };
const IN: City[][] = [
  ['P', 'G', 'D'],
  ['D', 'P', 'D'],
  ['G', 'P', 'G'],
];
const NARROW_OUT: City[][] = [
  ['P', 'G'],
  ['D', 'D'],
  ['P', 'G'],
];
const WIDE_OUT: City[][] = [
  ['P', 'P', 'P'],
  ['G', 'G', 'G'],
  ['D', 'D', 'D'],
];
const PY = [300, 440, 580];
const CELL = 38;
const GAP = 6;
const BW = 150;
const L_IN = 125;
const L_OUT = 395;
const R_IN = 605;
const R_OUT = 875;

function Part({ x, y, cities, show = true, delay = 0, label }: { x: number; y: number; cities: City[]; show?: boolean; delay?: number; label?: string }) {
  const w = cities.length * CELL + (cities.length - 1) * GAP;
  return (
    <>
      <Box x={x} y={y} w={BW} h={80} tone="ink" fill="surface" show={show} delay={delay} tag={label} />
      <Cells values={cities} x={x - w / 2} y={y} cell={CELL} gap={GAP} indices={false} highlight={Object.fromEntries(cities.map((c, i) => [i, TONE[c]]))} show={show} delay={delay} stagger={0} />
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const narrowOn = s >= 1 && s <= 4;
  const wideAll = s === 4;
  const wideOn = s >= 3 && s <= 4;
  const pick = s <= 4;

  return (
    <>
      <SceneTitle sub="does an output partition need one input partition, or many?">Narrow vs wide</SceneTitle>

      <Swimlane x={30} y={150} w={460} h={530} title="narrow: filter" tone="muted" active={s >= 1 && s <= 2} show={pick} />
      <Swimlane x={510} y={150} w={460} h={530} title="wide: groupBy(city)" tone="warning" active={s >= 3 && s <= 4} show={pick} />

      {/* inputs */}
      {PY.map((y, i) => (
        <Part key={`li${i}`} x={L_IN} y={y} cities={IN[i]!} show={pick} label={i === 0 ? 'input' : undefined} />
      ))}
      {PY.map((y, i) => (
        <Part key={`ri${i}`} x={R_IN} y={y} cities={IN[i]!} show={pick} label={i === 0 ? 'input' : undefined} />
      ))}

      {/* narrow: one to one */}
      {PY.map((y, i) => (
        <Arrow key={`na${i}`} from={[L_IN + BW / 2, y]} to={[L_OUT - BW / 2, y]} tone="muted" trim={6} show={narrowOn} />
      ))}
      {s === 1 && PY.map((y, i) => <Travel key={`nt${i}`} path={[[L_IN + BW / 2, y], [L_OUT - BW / 2, y]]} label="rows" tone="muted" duration={0.9} delay={0.2} absorb />)}
      {PY.map((y, i) => (
        <Part key={`lo${i}`} x={L_OUT} y={y} cities={NARROW_OUT[i]!} show={narrowOn} delay={s === 1 ? 1.1 : 0} label={i === 0 ? 'output' : undefined} />
      ))}
      <Label x={260} y={650} size="sm" tone="muted" show={s === 2} delay={0.3}>
        1 parent each · no data moves
      </Label>

      {/* wide: every input to the Pune output, then all */}
      {PY.map((y, i) => (
        <Arrow key={`wp${i}`} from={[R_IN + BW / 2, y]} to={[R_OUT - BW / 2, PY[0]!]} tone="warning" trim={6} show={wideOn} />
      ))}
      {s === 3 && PY.map((y, i) => <Travel key={`wt${i}`} path={[[R_IN + BW / 2, y], [R_OUT - BW / 2, PY[0]!]]} label="P" tone="accent" duration={1} delay={0.3 + i * 0.2} absorb />)}
      {[1, 2].flatMap((o) =>
        PY.map((y, i) => <Arrow key={`w${o}${i}`} from={[R_IN + BW / 2, y]} to={[R_OUT - BW / 2, PY[o]!]} tone="warning" trim={6} show={wideAll} delay={0.2 + o * 0.2} />),
      )}
      {s === 4 &&
        [1, 2].flatMap((o) => PY.map((y, i) => <Travel key={`wa${o}${i}`} path={[[R_IN + BW / 2, y], [R_OUT - BW / 2, PY[o]!]]} label={o === 1 ? 'G' : 'D'} tone={o === 1 ? 'info' : 'success'} duration={1} delay={0.4 + (o - 1) * 0.4 + i * 0.12} absorb />))}
      {PY.map((y, i) => (
        <Part key={`ro${i}`} x={R_OUT} y={y} cities={WIDE_OUT[i]!} show={(s === 3 && i === 0) || wideAll} delay={s === 3 ? 1.5 : s === 4 && i > 0 ? 1.6 : 0} label={i === 0 ? 'output' : undefined} />
      ))}
      <Label x={740} y={650} size="sm" tone="warning" show={s === 4} delay={1.8}>
        many parents each → shuffle
      </Label>

      {/* the lists */}
      <Table
        x={160}
        y={170}
        columns={['narrow: no shuffle', 'wide: shuffle, new stage']}
        colW={[320, 360]}
        rowH={56}
        rows={[
          ['filter', 'groupBy(...).agg'],
          ['select', 'join (not broadcast)'],
          ['withColumn', 'distinct'],
          ['map', 'orderBy'],
          ['union', 'repartition'],
        ]}
        highlightCols={{ 1: 'warning' }}
        show={s >= 5}
      />
      <Label x={500} y={570} size="sm" tone="ink" wrap={820} show={s === 5} delay={0.5}>
        Filter and select before a wide step, so less data is shuffled.
      </Label>
      <Label x={500} y={600} size="md" tone="ink" wrap={860} show={s === 6} delay={0.3}>
        Narrow: one parent per output partition. Wide: many parents, so a shuffle and a new stage.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One parent or many',
  steps: [
    { caption: 'Orders split into 3 partitions. Each square is a row, coloured by city: **Pune**, **Goa**, **Delhi**. The cities are mixed in every partition. We apply two different transformations to the same data.', duration: 10000 },
    { caption: 'Left: `filter(df.amount > 0)`. To filter partition 1, Spark needs only partition 1. Each output partition comes from **exactly one** input partition. That is a **narrow** transformation.', duration: 10000 },
    { caption: 'Narrow means no data moves between machines. Spark chains narrow steps inside one stage, so read, filter and select run back to back on the same rows in one task.', duration: 9500 },
    {
      caption: 'Right: `groupBy("city").sum(...)`. To build the Pune output, Spark needs the Pune rows from **every** input partition.',
      duration: 9500,
      checkpoint: {
        prompt: 'To total Pune, which input partitions does the Pune output partition need?',
        options: ['Only partition 1', 'All three, because Pune rows are in each of them', 'None: Spark sums each partition separately and stops there'],
        answer: 1,
        explanation: 'Pune rows are spread over all inputs, so they must all be brought together. That is what makes the transformation wide.',
      },
    },
    { caption: 'The same holds for Goa and Delhi: every output depends on every input. That is a **wide** transformation. The rows are regrouped by key across the network, a **shuffle**, and a new stage begins.', duration: 11000 },
    { caption: 'Narrow: `filter`, `select`, `withColumn`, `map`, `union`. Wide: `groupBy`, `join` unless one side is broadcast (copied whole to every executor), `distinct`, `orderBy`, `repartition`.', duration: 11000 },
    { caption: 'Interview answer: in a narrow transformation each output partition depends on one input partition, so nothing moves and steps chain in one stage. In a wide transformation, such as `groupBy` or `join`, an output partition needs data from many inputs, which forces a shuffle and a new stage.', duration: 12500 },
  ],
  Scene,
});
