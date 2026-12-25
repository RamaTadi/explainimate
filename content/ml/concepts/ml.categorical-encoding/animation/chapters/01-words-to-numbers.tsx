'use client';
import { Arrow, Box, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   raw category values ink · label codes (and the false order they imply) danger
 *   one-hot columns info · ordinal codes (true order) success · the column that is changing accent
 */

const COLOURS = ['red', 'green', 'blue', 'green'] as const;
const CODE: Record<(typeof COLOURS)[number], number> = { red: 0, green: 1, blue: 2 };
const HOT = ['red', 'green', 'blue'] as const;

const RY = (i: number) => 250 + i * 70;
const CX = 120;
const LX = 290;
const HX = [470, 610, 750];

// number line for the label codes
const NL = { x0: 520, x1: 860, y: 360 };
const nx = (v: number) => NL.x0 + (v / 2) * (NL.x1 - NL.x0);

const SIZES = ['small', 'medium', 'large'] as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const table = s <= 3;
  const hot = s === 3;

  return (
    <>
      <SceneTitle sub="how you turn words into numbers changes what the model believes">Encoding categories</SceneTitle>

      {/* the raw column */}
      <Place show={table}>
        <Label x={CX} y={195} size="sm" mono weight={650}>colour</Label>
        {COLOURS.map((col, i) => (
          <Box key={`c${i}`} x={CX} y={RY(i)} w={130} h={52} label={col} labelSize="sm" mono tone="ink" fill="surface" delay={i * 0.06} />
        ))}
      </Place>

      {/* label encoding */}
      <Place show={s >= 1 && table} opacity={hot ? 0.3 : 1}>
        <Label x={LX} y={195} size="sm" mono weight={650} tone="danger">label code</Label>
        {COLOURS.map((col, i) => (
          <Box key={`l${i}`} x={LX} y={RY(i)} w={130} h={52} label={String(CODE[col])} labelSize="sm" mono tone="danger" fill="soft" delay={0.3 + i * 0.1} />
        ))}
      </Place>

      {/* the order the codes invent */}
      <Place show={s >= 1 && s <= 2}>
        <Arrow from={[NL.x0 - 20, NL.y]} to={[NL.x1 + 30, NL.y]} tone="faint" head="end" delay={0.8} />
        {HOT.map((h) => (
          <g key={h}>
            <Box x={nx(CODE[h])} y={NL.y} w={20} h={20} radius={10} tone="danger" fill="solid" delay={1 + CODE[h] * 0.2} />
            <Label x={nx(CODE[h])} y={NL.y + 44} size="sm" mono tone="danger" delay={1 + CODE[h] * 0.2}>{`${h} = ${CODE[h]}`}</Label>
          </g>
        ))}
        <Label x={NL.x0 - 10} y={NL.y - 90} anchor="start" size="sm" tone="muted" delay={1.4}>what a model sees:</Label>
      </Place>
      <Place show={s === 2}>
        <Label x={(nx(0) + nx(1)) / 2} y={NL.y - 26} size="xs" tone="danger">1 apart</Label>
        <Label x={(nx(1) + nx(2)) / 2} y={NL.y - 26} size="xs" tone="danger">1 apart</Label>
        <Label x={690} y={520} size="sm" tone="danger" weight={650} wrap={420} delay={0.6}>
          green is &quot;between&quot; red and blue, and blue &gt; red. None of that is true.
        </Label>
      </Place>

      {/* one-hot */}
      <Place show={hot}>
        {HOT.map((h, j) => (
          <Label key={h} x={HX[j]!} y={195} size="sm" mono weight={650} tone="info" delay={j * 0.15}>{`is_${h}`}</Label>
        ))}
        {COLOURS.map((col, i) =>
          HOT.map((h, j) => (
            <Box key={`h${i}${j}`} x={HX[j]!} y={RY(i)} w={120} h={52} label={col === h ? '1' : '0'} labelSize="sm" mono tone={col === h ? 'info' : 'faint'} fill={col === h ? 'soft' : 'surface'} glow={col === h} glowTone="info" delay={0.4 + i * 0.12 + j * 0.05} />
          )),
        )}
        <Label x={610} y={570} size="sm" tone="info" wrap={420} delay={1.2}>
          one 0/1 column per category: no order, all equally far apart
        </Label>
      </Place>

      {/* ordinal */}
      <Place show={s === 4}>
        <Label x={200} y={195} size="sm" mono weight={650}>t-shirt size</Label>
        <Label x={420} y={195} size="sm" mono weight={650} tone="success">ordinal code</Label>
        {SIZES.map((sz, i) => (
          <g key={sz}>
            <Box x={200} y={RY(i)} w={160} h={52} label={sz} labelSize="sm" mono tone="ink" fill="surface" delay={i * 0.06} />
            <Box x={420} y={RY(i)} w={130} h={52} label={String(i)} labelSize="sm" mono tone="success" fill="soft" delay={0.4 + i * 0.15} />
          </g>
        ))}
        <Arrow from={[530, RY(0)]} to={[530, RY(2)]} tone="success" delay={1} />
        <Label x={555} y={RY(1)} anchor="start" size="sm" tone="success" delay={1}>really bigger</Label>
        <Label x={500} y={560} size="sm" tone="success" wrap={760} delay={1.4}>
          Here the order is real, so integers carry true information.
        </Label>
      </Place>

      {/* many values */}
      <Place show={s >= 5}>
        <Box x={210} y={320} w={300} h={110} label="city" sub="10,000 different values" labelSize="md" mono tone="ink" fill="surface" />
        <Travel key="many" path={[[360, 320], [530, 320]]} label="one-hot" tone="info" w={130} delay={0.4} duration={1} />
        <Box x={770} y={320} w={330} h={110} label="10,000 columns" sub="almost every cell is 0" labelSize="md" tone="danger" fill="soft" delay={1.3} />
        <Label x={120} y={480} anchor="start" size="sm" tone="success" delay={1.8}>✓ group rare cities into &quot;other&quot;</Label>
        <Label x={120} y={540} anchor="start" size="sm" tone="success" delay={2.1}>✓ target encoding: replace each city by its average label</Label>
        <Label x={120} y={600} anchor="start" size="sm" tone="muted" delay={2.4}>(needs care: it can leak the answer)</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Words to numbers',
  steps: [
    { caption: 'A `colour` column holds words: red, green, blue. Models multiply and add numbers, so every category must become numbers first. That step is called **encoding**.', duration: 8500 },
    { caption: '**Label encoding** gives each category an integer: red = 0, green = 1, blue = 2. Compact, one column. But put those codes on a number line and see what a model sees.', duration: 9500 },
    {
      caption: 'The codes invent an **order** and **distances**: blue looks bigger than red, and green sits exactly halfway between them. Models that weigh numbers or measure distance take that literally.',
      checkpoint: {
        prompt: 'With red = 0, green = 1, blue = 2, what false fact can a linear model pick up?',
        options: ['Nothing, the codes are just names', 'That green is halfway between red and blue', 'That red is the most common colour'],
        answer: 1,
        explanation: 'To a model the codes are ordinary numbers, so 1 is between 0 and 2. Colours have no such order.',
      },
      duration: 10500,
    },
    { caption: '**One-hot encoding** makes one 0/1 column per category. Each row has a single 1 in its own column. No category is bigger, and all are equally far apart: nothing false is implied. It is the safe default.', duration: 11000 },
    { caption: 'Some categories **do** have an order: small < medium < large. Then integer codes are right, because the order is true information. This is **ordinal encoding**.', duration: 9000 },
    { caption: 'What if a column has 10,000 values, like `city`? One-hot makes 10,000 mostly-zero columns, and rare cities have too few rows to learn from. Group rare values into "other", or use **target encoding**, which needs care.', duration: 11500 },
    { caption: 'Interview answer: label encoding invents an order, so use integers only for truly ordered categories (ordinal encoding). One-hot gives one 0/1 column per category and implies no order. For thousands of values, group rare ones or use target encoding.', duration: 11500 },
  ],
  Scene,
});
