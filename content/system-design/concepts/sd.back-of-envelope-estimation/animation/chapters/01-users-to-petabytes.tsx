'use client';
import { Arrow, Box, Callout, Counter, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   assumptions ink · the number being worked out now accent · finished numbers info
 *   design decisions success · the rounding trick warning
 * All inputs are illustrative. Worked numbers (python3):
 *   10e6/86400 = 115.7 uploads/s; 500e6/86400 = 5,787 reads/s; 10e6 * 2 MB = 20 TB/day; * 365 = 7.3 PB/year.
 */

const CX = [135, 375, 615, 855];
const CY = 360;
const CW = 210;
const CH = 230;

interface Card {
  title: string;
  lines: string;
  value: number;
  fmt: (v: number) => string;
  from: number;
}
const CARDS: Card[] = [
  { title: 'assumptions', lines: '10M users/day\n1 upload each\n50 views each\n2 MB a photo', value: 0, fmt: () => '', from: 0 },
  { title: 'uploads', lines: '10M a day\n÷ 100k s', value: 100, fmt: (v) => `${Math.round(v)}/s`, from: 2 },
  { title: 'reads', lines: '500M a day\n÷ 100k s', value: 5000, fmt: (v) => `${Math.round(v).toLocaleString('en-US')}/s`, from: 3 },
  { title: 'storage', lines: '10M × 2 MB\n= 20 TB/day\n× 365', value: 7, fmt: (v) => `≈ ${Math.round(v)} PB/yr`, from: 4 },
];
const DECIDE = ['', 'one database\nis enough', 'cache + CDN\nin front', 'object\nstorage'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tone = (i: number): Tone => (i === 0 ? 'ink' : CARDS[i]!.from === s ? 'accent' : 'info');

  return (
    <>
      <SceneTitle sub="from users to requests per second to storage per year">Estimating a photo app</SceneTitle>

      <Callout at={[500, 175]} text="1 day = 86,400 s ≈ 100,000 s. Round hard: powers of ten are easy to divide." tone="warning" width={700} show={s >= 1 && s <= 4} delay={0.2} />

      {CARDS.map((card, i) => {
        const on = s >= card.from;
        const cur = card.from === s && i > 0;
        return (
          <g key={card.title}>
            <Box x={CX[i]!} y={CY} w={CW} h={CH} tone={tone(i)} fill={cur ? 'soft' : 'surface'} glow={cur && i === 3} show={on && s <= 6} />
            <Label x={CX[i]!} y={CY - 88} size="sm" weight={650} tone={tone(i)} show={on && s <= 6}>
              {card.title}
            </Label>
            <Label x={CX[i]!} y={i === 0 ? CY + 20 : CY - 20} size="sm" mono show={on && s <= 6} delay={cur ? 0.3 : 0}>
              {card.lines}
            </Label>
            {i > 0 && <Counter x={CX[i]!} y={CY + 78} value={on ? card.value : 0} format={card.fmt} size="md" tone={tone(i)} show={on && s <= 6} delay={cur ? 1 : 0} />}
            {i > 0 && <Arrow from={[CX[i - 1]! + CW / 2, CY]} to={[CX[i]! - CW / 2, CY]} tone="muted" show={on && s <= 6} />}
          </g>
        );
      })}
      {s === 3 && <Travel key="r" path={[[CX[0]!, CY + 150], [CX[2]! - 70, CY + 150]]} label="× 50 views" size="xs" tone="accent" delay={0.2} duration={1.4} />}
      <Label x={CX[2]!} y={CY + 200} size="sm" tone="accent" show={s === 3} delay={1.8}>
        peak ≈ 2× = 10,000/s
      </Label>
      <Label x={CX[3]!} y={CY + 150} size="xs" tone="muted" show={s === 4} delay={1.6}>
        1 PB = 1,000 TB
      </Label>

      {DECIDE.map((d, i) =>
        i === 0 ? null : (
          <g key={`d${i}`}>
            <Arrow from={[CX[i]!, CY + CH / 2]} to={[CX[i]!, 560]} tone="success" show={s >= 5 && s <= 6} delay={0.2 + i * 0.4} />
            <Box x={CX[i]!} y={610} w={CW} h={90} tone="success" fill="soft" show={s >= 5 && s <= 6} delay={0.4 + i * 0.4} />
            <Label x={CX[i]!} y={610} size="sm" weight={600} show={s >= 5 && s <= 6} delay={0.5 + i * 0.4}>
              {d}
            </Label>
          </g>
        ),
      )}
      <Label x={CX[0]!} y={610} size="sm" tone="muted" wrap={200} show={s >= 5 && s <= 6} delay={0.2}>
        what the numbers decide
      </Label>
      <Label x={500} y={715} size="xs" tone="warning" show={s === 6} delay={0.4}>
        exact: 116 uploads/s · 5,787 reads/s · 7.3 PB/yr: same order of magnitude
      </Label>

      <Label x={500} y={420} size="md" wrap={840} show={s === 7} delay={0.2}>
        State assumptions, round a day to 100,000 seconds, and go from users to requests per second, peak and storage. The order of magnitude decides the design.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Users to petabytes',
  steps: [
    { caption: 'How big must a photo app be? Start from stated assumptions: 10 million **daily active users**, each uploading 1 photo and viewing 50 a day, with photos of about 2 MB. These numbers are illustrative; say them out loud.', duration: 12500 },
    { caption: 'One trick does most of the work: a day has 86,400 seconds, so call it **100,000**. Rounding to powers of ten makes the division easy, and the answer stays close enough.', duration: 10000 },
    { caption: 'Uploads per second: 10 million a day divided by 100,000 seconds is **100 uploads per second**. Requests per second is often called **QPS**, queries per second.', duration: 10500 },
    { caption: 'Reads: 50 views each is 500 million a day, so **5,000 reads per second**, about 10,000 in the busiest hour. Reads outnumber writes 50 to 1.', duration: 10500 },
    {
      caption: 'Storage: 10 million photos × 2 MB is 20 terabytes a day. Times 365 is about **7 petabytes a year**. A petabyte is 1,000 terabytes, and a terabyte is 1,000 gigabytes.',
      duration: 12000,
      checkpoint: {
        prompt: '10 million new photos a day, about 2 MB each. Roughly how much storage per year?',
        options: ['About 7 gigabytes', 'About 7 terabytes', 'About 7 petabytes'],
        answer: 2,
        explanation: '10 million × 2 MB = 20 million MB = 20 TB a day. 20 TB × 365 ≈ 7,300 TB, which is about 7 PB.',
      },
    },
    { caption: 'Now the numbers make decisions. 100 uploads per second fits one database. 10,000 image reads per second calls for a cache and a **CDN**, servers near users that keep copies. Petabytes of images go to object storage.', duration: 13000 },
    { caption: 'Was rounding safe? The exact answers are 116 uploads per second and 7.3 petabytes: the same order of magnitude. An estimate only has to land in the right power of ten.', duration: 10500 },
    { caption: 'The interview answer: I state my assumptions, round a day to 100,000 seconds, and go from users to requests per second, peak and storage per year. The order of magnitude decides the design.', duration: 10500 },
  ],
  Scene,
});
