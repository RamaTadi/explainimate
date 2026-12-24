'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: ordinary amounts ink · quartiles and IQR info · fences warning · kept rows success · dropped row danger
 */

const CODE = 'def drop_outliers(df, col):\n    q1 = df[col].quantile(0.25)\n    q3 = df[col].quantile(0.75)\n    iqr = q3 - q1\n    low = q1 - 1.5 * iqr\n    high = q3 + 1.5 * iqr\n    return df[df[col].between(low, high)]';
const ROWS: [number, number][] = [[101, 50], [102, 20], [103, 200], [104, 60], [105, 40]];
const rowX = (i: number) => 230 + i * 110;
const ROW_Y = 460;
/** Position of an amount on the number line. */
const vx = (v: number) => 70 + v * 4.2;
const LINE_Y = 600;
const VX = 740;

/** One variable: the name stays, a changed value fades in after `delay` (when the moving item has arrived). */
function Var({ x, y, name, v, tone = 'ink', delay = 0, gap = 130 }: { x: number; y: number; name: string; v?: string | number; tone?: Tone; delay?: number; gap?: number }) {
  return (
    <>
      <Label x={x} y={y} anchor="start" size="sm" mono tone="muted">{name}</Label>
      {v !== undefined && <Label key={String(v)} x={x + gap} y={y} anchor="start" size="sm" mono weight={650} tone={tone} delay={delay}>{String(v)}</Label>}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const onLine = c.during(1, 6);
  const back = s >= 7;
  const toneOf = (v: number): Tone => {
    if (v === 200 && s >= 6) return 'danger';
    if (back) return 'success';
    if ((v === 40 && s === 2) || (v === 60 && s === 3) || (s === 4 && (v === 40 || v === 60))) return 'info';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub="which amount is far away from the rest?">Drop outliers with the IQR rule</SceneTitle>
      <CodeBlock x={40} y={125} w={660} lineH={34} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 2: [2], 3: [3], 4: [4], 5: [5, 6], 6: [7], 8: [] })} />

      {s >= 2 && <Var x={VX} y={150} name="q1" v={40} tone="info" delay={s === 2 ? 1.4 : 0} />}
      {s >= 3 && <Var x={VX} y={200} name="q3" v={60} tone="info" delay={s === 3 ? 1.4 : 0} />}
      {s >= 4 && <Var x={VX} y={250} name="iqr" v={20} tone="info" delay={s === 4 ? 0.8 : 0} />}
      {s >= 5 && <Var x={VX} y={300} name="low" v={10} tone="warning" delay={s === 5 ? 0.8 : 0} />}
      {s >= 5 && <Var x={VX} y={350} name="high" v={90} tone="warning" delay={s === 5 ? 1.4 : 0} />}

      <Label x={55} y={418} anchor="start" size="sm" mono tone="muted" show={!onLine}>order_id</Label>
      <Label x={55} y={ROW_Y} anchor="start" size="sm" mono tone="muted" show={!onLine}>amount</Label>
      {ROWS.map(([id, v], i) => <Label key={id} x={rowX(i)} y={418} size="sm" mono tone="muted" show={s === 0 || (back && v !== 200)}>{String(id)}</Label>)}

      <Arrow from={[60, LINE_Y]} to={[950, LINE_Y]} tone="faint" show={s >= 1} />
      <Box x={(vx(40) + vx(60)) / 2} y={LINE_Y} w={vx(60) - vx(40)} h={18} tone="info" fill="soft" show={s >= 4} />
      <Label x={vx(40)} y={636} size="sm" mono tone="info" show={s >= 2} delay={s === 2 ? 0.4 : 0}>Q1</Label>
      <Label x={vx(60)} y={636} size="sm" mono tone="info" show={s >= 3} delay={s === 3 ? 0.4 : 0}>Q3</Label>
      <Arrow from={[vx(10), 510]} to={[vx(10), 618]} head="none" tone="warning" width="bold" show={s >= 5} delay={s === 5 ? 0.8 : 0} />
      <Arrow from={[vx(90), 510]} to={[vx(90), 618]} head="none" tone="warning" width="bold" show={s >= 5} delay={s === 5 ? 1.4 : 0} />
      <Label x={vx(10)} y={642} size="sm" mono tone="warning" show={s >= 5} delay={s === 5 ? 0.8 : 0}>10</Label>
      <Label x={vx(90)} y={642} size="sm" mono tone="warning" show={s >= 5} delay={s === 5 ? 1.4 : 0}>90</Label>
      <Arrow from={[vx(40), 676]} to={[vx(10), 676]} tone="warning" show={c.during(5, 6)} delay={0.2} />
      <Arrow from={[vx(60), 676]} to={[vx(90), 676]} tone="warning" show={c.during(5, 6)} delay={0.8} />
      <Label x={vx(50)} y={714} size="sm" tone="warning" show={c.during(5, 6)}>1.5 × 20 = 30 of room on each side</Label>

      {ROWS.map(([id, v], i) => {
        const line = onLine || (v === 200 && back);
        const tone = toneOf(v);
        return <Box key={id} x={line ? vx(v) : rowX(i)} y={line ? 555 : ROW_Y} w={line ? (v === 200 ? 60 : 38) : 76} h={44} label={String(v)} labelSize="sm" mono tone={tone} fill={tone === 'ink' ? 'surface' : 'soft'} opacity={v === 200 && back ? 0.35 : 1} delay={s === 1 || s === 7 ? i * 0.15 : 0} />;
      })}
      {s === 2 && <Travel key="q1" path={[[vx(40), 555], [VX + 145, 150]]} label="40" tone="info" delay={0.5} duration={1} absorb />}
      {s === 3 && <Travel key="q3" path={[[vx(60), 555], [VX + 145, 200]]} label="60" tone="info" delay={0.5} duration={1} absorb />}

      <Label x={590} y={636} anchor="start" size="sm" tone="danger" wrap={370} show={s === 6} delay={0.6}>200 is above 90, so it is outside the fences</Label>
      <Label x={590} y={655} anchor="start" size="sm" tone="success" wrap={370} show={s === 7} delay={1}>4 rows returned, in their original order</Label>
      <Label x={590} y={665} anchor="start" size="sm" tone="danger" wrap={370} show={s >= 8}>a missing amount fails between() too, so its row would vanish</Label>
    </>
  );
}

export default defineChapter({
  title: 'Drop outlier rows with the IQR rule',
  steps: [
    { caption: 'Five orders. An **outlier** is a value far away from the rest. 200 looks suspicious, but "looks" is not a rule. The IQR rule tells us exactly where to draw the line.' },
    { caption: 'Picture the amounts on a number line, from small to large: 20, 40, 50, 60, and 200 far to the right.', duration: 6500 },
    { caption: '**Q1**, the first quartile, is the value a quarter of the way along the sorted amounts. Here it is **40**.' },
    { caption: '**Q3**, the third quartile, is three quarters of the way along: **60**.', duration: 5500 },
    { caption: 'The **IQR** (interquartile range) is Q3 − Q1 = 60 − 40 = **20**. It says how wide the middle half of the data is.' },
    { caption: 'Now allow 1.5 IQRs of room on each side: 1.5 × 20 = 30. The lower fence is 40 − 30 = **10** and the upper fence is 60 + 30 = **90**.' },
    {
      caption: '`between(low, high)` asks each row: is your amount from 10 to 90? Only 200 says no.',
      checkpoint: {
        prompt: 'The fences are 10 and 90. Which amounts are outliers?',
        options: ['20 and 200', 'Only 200', 'None'],
        answer: 1,
        explanation: '20 is above the lower fence of 10, so it stays. 200 is above the upper fence of 90.',
      },
    },
    { caption: 'The result keeps the rows that said yes: orders 101, 102, 104 and 105. The original table is not changed; you get a new one.' },
    { caption: 'In the interview: keep rows between Q1 − 1.5 × IQR and Q3 + 1.5 × IQR. Mention **missing values**: they fail the test and disappear. And check whether 200 is an error or a real large order before dropping it.' },
  ],
  Scene,
});
