'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, Place, SceneTitle, Sweep, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   query accent · key info · angle / score warning · unseen angles danger · trained range success
 * Angles, lengths and lengths of context are illustrative: θ = 20° per position, query length 1.2 at 30°,
 * key length 1.0 at 10°. Scores = |q|·|k|·cos(angle between), computed below.
 */

const THETA = 20;
const Q_LEN = 1.2;
const K_LEN = 1.0;
const Q0 = 30;
const K0 = 10;
const rad = (d: number) => (d * Math.PI) / 180;
const qAng = (m: number) => Q0 + m * THETA;
const kAng = (n: number) => K0 + n * THETA;
const score = (m: number, n: number) => Q_LEN * K_LEN * Math.cos(rad(qAng(m) - kAng(n)));
const SCORE_NEAR = score(3, 2);
const SCORE_FAR = score(51, 50);
const mod = (d: number) => ((d % 360) + 360) % 360;

const CX = 320;
const CY = 440;
const UNIT = 170;
const tip = (cx: number, cy: number, len: number, deg: number): Point => [cx + len * Math.cos(rad(deg)), cy - len * Math.sin(rad(deg))];

function Dial({ q, k, showQ = true, showK = true }: { q: number; k: number; showQ?: boolean; showK?: boolean }) {
  return (
    <>
      <Box x={CX} y={CY} w={2 * UNIT * 1.3} h={2 * UNIT * 1.3} radius={UNIT * 1.3} fill="none" tone="faint" strokeWidth="hair" dashed />
      <Arrow from={[CX - UNIT * 1.4, CY]} to={[CX + UNIT * 1.4, CY]} tone="faint" width="hair" head="none" />
      <Arrow from={[CX, CY + UNIT * 1.4]} to={[CX, CY - UNIT * 1.4]} tone="faint" width="hair" head="none" />
      {showK && <Arrow from={[CX, CY]} to={tip(CX, CY, K_LEN * UNIT, k)} tone="info" width="bold" draw={false} />}
      {showK && <Label x={tip(CX, CY, K_LEN * UNIT + 34, k)[0]} y={tip(CX, CY, K_LEN * UNIT + 34, k)[1]} size="sm" mono tone="info" weight={650}>k</Label>}
      {showQ && <Arrow from={[CX, CY]} to={tip(CX, CY, Q_LEN * UNIT, q)} tone="accent" width="bold" draw={false} />}
      {showQ && <Label x={tip(CX, CY, Q_LEN * UNIT + 30, q)[0]} y={tip(CX, CY, Q_LEN * UNIT + 30, q)[1]} size="sm" mono tone="accent" weight={650}>q</Label>}
    </>
  );
}

const PANEL = 745;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const dial = s >= 1 && s <= 4;

  return (
    <>
      <SceneTitle sub="rotate by position, compare by angle">Rotary position embedding (RoPE)</SceneTitle>

      {/* 0: absolute positions */}
      {s === 0 && (
        <>
          {([
            [2, 260],
            [50, 430],
          ] as const).map(([p, y]) => (
            <Fragment key={p}>
              <Box x={220} y={y} w={140} h={58} label="cat" labelSize="sm" mono tone="info" fill="soft" tag={`pos ${p}`} />
              <Box x={380} y={y} w={140} h={58} label="sat" labelSize="sm" mono tone="accent" fill="soft" tag={`pos ${p + 1}`} />
              <Label x={490} y={y} size="sm" anchor="start" tone="muted">{`+ position vectors ${p}, ${p + 1}`}</Label>
            </Fragment>
          ))}
          <Label x={500} y={570} size="sm" tone="danger" wrap={800} delay={0.6}>added positions are absolute: the two pairs look different</Label>
          <Label x={500} y={630} size="sm" tone="success" wrap={800} delay={1}>but what matters is the same: they are neighbours, distance 1</Label>
        </>
      )}

      {/* 1–4: the dial */}
      {dial && s === 1 && (
        <Sweep values={[0, 3]} duration={3} delay={0.4}>
          {(m) => (
            <>
              <Dial q={qAng(m)} k={kAng(2)} showK={false} />
              <Label x={PANEL} y={300} size="sm" tone="accent" weight={650}>query of "sat", position 3</Label>
              <Label x={PANEL} y={350} size="sm" mono tone="accent">{`rotated by ${Math.round(m)} × ${THETA}° = ${Math.round(m * THETA)}°`}</Label>
            </>
          )}
        </Sweep>
      )}
      {dial && s === 2 && (
        <Sweep values={[0, 2]} duration={2.4} delay={0.4}>
          {(n) => (
            <>
              <Dial q={qAng(3)} k={kAng(n)} />
              <Label x={PANEL} y={300} size="sm" tone="info" weight={650}>key of "cat", position 2</Label>
              <Label x={PANEL} y={350} size="sm" mono tone="info">{`rotated by ${Math.round(n)} × ${THETA}° = ${Math.round(n * THETA)}°`}</Label>
            </>
          )}
        </Sweep>
      )}
      {dial && s === 3 && (
        <>
          <Dial q={qAng(3)} k={kAng(2)} />
          <Label x={PANEL} y={260} size="sm" tone="warning" weight={650}>angle between q and k</Label>
          <Label x={PANEL} y={310} size="sm" mono tone="warning">{`(${Q0}° − ${K0}°) + 1 × ${THETA}° = ${qAng(3) - kAng(2)}°`}</Label>
          <Label x={PANEL} y={400} size="sm" mono tone="warning" delay={0.6}>{`score = ${Q_LEN} × ${K_LEN} × cos ${qAng(3) - kAng(2)}°`}</Label>
          <Label x={PANEL} y={450} size="md" mono tone="warning" weight={700} delay={0.9}>{`= ${SCORE_NEAR.toFixed(2)}`}</Label>
          <Label x={PANEL} y={540} size="sm" tone="muted" wrap={380} delay={1.2}>positions enter only as the difference m − n</Label>
        </>
      )}
      {dial && s === 4 && (
        <Sweep values={[3, 51]} duration={5} delay={0.4} ease="inOut">
          {(m) => (
            <>
              <Dial q={qAng(m)} k={kAng(m - 1)} />
              <Label x={PANEL} y={260} size="sm" tone="muted">positions</Label>
              <Label x={PANEL} y={305} size="sm" mono tone="ink">{`key ${Math.round(m - 1)}, query ${Math.round(m)}`}</Label>
              <Label x={PANEL} y={370} size="sm" mono tone="muted">{`q at ${Math.round(mod(qAng(m)))}°, k at ${Math.round(mod(kAng(m - 1)))}°`}</Label>
              <Label x={PANEL} y={450} size="md" mono tone="warning" weight={700}>{`score = ${score(m, m - 1).toFixed(2)}`}</Label>
            </>
          )}
        </Sweep>
      )}
      <Label x={PANEL} y={540} size="sm" tone="success" wrap={380} show={s === 4} delay={5.6}>{`still ${SCORE_FAR.toFixed(2)}: only the distance counts`}</Label>

      {/* 5: many pairs, many speeds */}
      {s === 5 && (
        <>
          {[
            ['fast', 50, 'accent'],
            ['medium', 18, 'accent'],
            ['slow', 4, 'accent'],
            ['very slow', 0.8, 'accent'],
          ].map(([name, th, t], i) => {
            const cx = 150 + i * 235;
            const cy = 360;
            return (
              <Fragment key={name as string}>
                <Box x={cx} y={cy} w={160} h={160} radius={80} fill="none" tone="faint" strokeWidth="hair" dashed delay={i * 0.15} />
                {[0, 1, 2, 3].map((p) => (
                  <Arrow key={p} from={[cx, cy]} to={tip(cx, cy, 72, p * (th as number) * 2)} tone={t as Tone} width={p === 0 ? 'hair' : 'base'} delay={0.3 + i * 0.15 + p * 0.2} />
                ))}
                <Label x={cx} y={cy + 110} size="sm" tone="ink" weight={650} delay={i * 0.15}>{name as string}</Label>
                <Label x={cx} y={cy + 145} size="xs" tone="muted" delay={i * 0.15}>{`positions 0–6`}</Label>
              </Fragment>
            );
          })}
          <Label x={500} y={600} size="sm" tone="muted" wrap={820} delay={1.2}>fast pairs separate nearby words; slow pairs still tell apart huge distances</Label>
          <Label x={500} y={660} size="sm" tone="info" wrap={820} delay={1.5}>only queries and keys are rotated; values are left alone</Label>
        </>
      )}

      {/* 6–7: long context */}
      {(s === 6 || s === 7) && (
        <>
          <Box x={CX} y={CY} w={2 * UNIT * 1.3} h={2 * UNIT * 1.3} radius={UNIT * 1.3} fill="none" tone="faint" strokeWidth="hair" dashed />
          {Array.from({ length: 9 }, (_, i) => (
            <Arrow key={`t${i}`} from={[CX, CY]} to={tip(CX, CY, UNIT, i * 15)} tone="success" width="hair" />
          ))}
          <Label x={CX + 160} y={CY - 210} size="sm" tone="success" anchor="start">seen in training (up to 4,000 tokens)</Label>
        </>
      )}
      {s === 6 &&
        Array.from({ length: 12 }, (_, i) => (
          <Arrow key={`u${i}`} from={[CX, CY]} to={tip(CX, CY, UNIT, 135 + i * 20)} tone="danger" width="base" dashed delay={0.5 + i * 0.08} />
        ))}
      <Place show={s === 6} delay={1.3}>
        <Label x={PANEL} y={480} size="sm" tone="danger" weight={650} wrap={380}>20,000 tokens: a slow pair reaches angles it never saw</Label>
        <Label x={PANEL} y={570} size="sm" tone="muted" wrap={380}>attention scores become unreliable</Label>
      </Place>
      {s === 7 && (
        <Sweep values={[1, 0.2]} duration={2.4} delay={0.6}>
          {(f) =>
            Array.from({ length: 12 }, (_, i) => (
              <Arrow key={`r${i}`} from={[CX, CY]} to={tip(CX, CY, UNIT, (135 + i * 20) * f)} tone={f < 0.25 ? 'success' : 'danger'} width="base" dashed draw={false} />
            ))
          }
        </Sweep>
      )}
      <Place show={s === 7} delay={0.4}>
        <Label x={PANEL} y={480} size="sm" tone="success" weight={650} wrap={380}>rescale positions: divide by 5 so 20,000 maps to 4,000</Label>
        <Label x={PANEL} y={570} size="sm" tone="muted" wrap={380}>then a short fine-tune on long texts</Label>
      </Place>

      <Box x={500} y={400} w={840} h={240} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={340} size="md" weight={650} wrap={760} show={c.at(8)}>
        Rotate q and k by position
      </Label>
      <Label x={500} y={430} size="sm" tone="muted" wrap={760} show={c.at(8)} delay={0.2}>
        Scores depend only on m − n. Beyond the trained length angles are new, so models rescale positions and fine-tune.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Rotate by position, compare by angle',
  steps: [
    { caption: 'Adding position vectors marks **absolute** positions: "cat sat" at positions 2–3 and at 50–51 become different inputs. Yet what usually matters is the same in both: the words are neighbours.', duration: 11000 },
    { caption: '**RoPE** (rotary position embedding) splits queries and keys into pairs of numbers and draws each pair as an arrow. In every attention layer, the query of the token at position 3 is **rotated** by 3 × 20° (θ = 20°, illustrative).', duration: 12500 },
    { caption: 'The key of the token at position 2 is rotated the same way, by 2 × 20°. Both arrows have now turned by an amount set by their own position.', duration: 10000 },
    { caption: `A dot product depends on the arrows\' lengths and the **angle between them**. That angle is the original gap plus (3 − 2) × 20°. The positions enter only as their difference. Here the score is ${SCORE_NEAR.toFixed(2)}.`, duration: 13000 },
    {
      caption: `Move the pair to positions 50 and 51. Both arrows spin much further, but they spin together, so the angle between them never changes: the score stays ${SCORE_FAR.toFixed(2)}. Attention sees **relative distance**.`,
      checkpoint: {
        prompt: 'The same "cat sat" pair moves from positions 2–3 to positions 50–51. What happens to the query·key score?',
        options: ['It grows, because the positions are bigger', 'It stays the same', 'It drops to zero'],
        answer: 1,
        explanation: 'Both vectors are rotated by an extra 48 × 20°. The angle between them is unchanged, and the dot product depends only on that angle and the lengths.',
      },
      duration: 13500,
    },
    { caption: 'Real queries have many pairs, each rotating at its own speed. **Fast** pairs make the next word look very different from the one after it; **slow** pairs barely turn, so they can still tell very long distances apart. Values are never rotated.', duration: 13000 },
    { caption: 'Long context: a model trained on texts up to, say, 4,000 tokens has only seen the angles those distances produce. At 20,000 tokens a slow pair reaches **angles it never met** in training, and attention becomes unreliable.', duration: 13000 },
    { caption: 'A common fix **rescales positions**: divide them so a 20,000-token input maps back into the familiar range of angles, then fine-tune briefly on long texts so the model adjusts to the finer spacing.', duration: 12000 },
    { caption: 'Interview answer: RoPE rotates query and key vectors by an angle proportional to their position, so their dot product depends only on relative distance. Beyond the trained length the angles are unfamiliar, so long-context models rescale positions and fine-tune.', duration: 12500 },
  ],
  Scene,
});
