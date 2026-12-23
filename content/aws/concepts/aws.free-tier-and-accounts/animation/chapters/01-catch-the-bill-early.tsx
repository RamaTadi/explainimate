'use client';
import { Box, Label, LineChart, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the account ink · spend warning · free allowance success · the budget line info
 *   alerts danger · your action accent
 * All amounts and days are illustrative: a forgotten server costs about $1.20 a day
 * once the free allowance runs out on day 10.
 */

const PER_DAY = 1.2;
const spend = (d: number) => Math.max(0, d - 10) * PER_DAY;
const line = (from: number, to: number): [number, number][] => {
  const pts: [number, number][] = [];
  for (let d = from; d <= to; d += 1) pts.push([d, spend(d)]);
  return pts;
};
const BUDGET = 10;
const FORECAST_DAY = 14;
const ACTUAL_DAY = 10 + BUDGET / PER_DAY; // about 18.3

const CH = { x: 130, y: 180, w: 640, h: 380 };
const sx = (d: number) => CH.x + (d / 30) * CH.w;
const sy = (v: number) => CH.y + CH.h - (v / 26) * CH.h;
const USER: Point = [895, 300];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chart = s >= 1 && s <= 5;
  const until = c.pick({ 1: 10, 2: 30, 3: FORECAST_DAY, 4: 30, 5: FORECAST_DAY });
  const budget = s >= 3 && s <= 5;
  const fmt = (v: number) => `$${v.toFixed(2)}`;

  const series = [
    { id: 'spend', points: line(0, until), tone: 'warning' as const },
    ...(budget ? [{ id: 'budget', points: [[0, BUDGET], [30, BUDGET]] as const, tone: 'info' as const, dashed: true, label: 'budget $10' }] : []),
    ...(s === 3 ? [{ id: 'fc', points: [[FORECAST_DAY, spend(FORECAST_DAY)], [30, spend(30)]] as const, tone: 'muted' as const, dashed: true, label: 'forecast' }] : []),
    ...(s === 5 ? [{ id: 'flat', points: [[FORECAST_DAY, spend(FORECAST_DAY)], [30, spend(FORECAST_DAY)]] as const, tone: 'accent' as const, label: 'stopped' }] : []),
  ];

  return (
    <>
      <SceneTitle sub={s === 0 ? 'one account, one bill' : s <= 2 ? 'a forgotten server, no alerts' : s <= 5 ? 'the same month with a budget' : 'day one on a new account'}>
        Free tier and billing alerts
      </SceneTitle>

      {/* step 0: the account */}
      <Box x={500} y={420} w={640} h={420} tone="ink" fill="surface" tag="AWS account" show={s === 0} />
      <Box x={345} y={290} w={260} h={60} label="email + password" labelSize="sm" tone="ink" show={s === 0} delay={0.3} />
      <Box x={655} y={290} w={260} h={60} label="payment method" labelSize="sm" tone="ink" show={s === 0} delay={0.5} />
      <Box x={500} y={420} w={570} h={80} label="servers, buckets, databases…" labelSize="sm" tone="muted" dashed show={s === 0} delay={0.8} />
      <Box x={500} y={550} w={280} h={64} label="one monthly bill" labelSize="sm" tone="warning" fill="soft" show={s === 0} delay={1.1} />

      {/* chart */}
      <LineChart x={CH.x} y={CH.y} w={CH.w} h={CH.h} xDomain={[0, 30]} yDomain={[0, 26]} xLabel="day of the month" yLabel="spend so far (illustrative)" series={series} show={chart} />
      {[0, 10, 20].map((d) => (
        <Label key={`d-${d}`} x={sx(d)} y={CH.y + CH.h + 26} size="xs" tone="faint" mono show={chart}>
          {String(d)}
        </Label>
      ))}
      <Box x={sx(5)} y={sy(0) - 50} w={sx(10) - sx(0) - 8} h={70} tone="success" fill="soft" label="free tier" labelSize="sm" show={chart} delay={0.3} />

      <Label x={sx(20)} y={sy(18)} size="sm" tone="warning" weight={650} show={s === 1} delay={1}>
        $0 so far
      </Label>
      <Label x={sx(15)} y={sy(20)} size="sm" tone="warning" weight={650} show={s === 2} delay={1.4}>
        {`bill arrives: ${fmt(spend(30))}`}
      </Label>
      <Label x={450} y={660} size="sm" tone="muted" wrap={700} show={s === 2} delay={1.8}>
        free allowance used up on day 10; nothing switched off
      </Label>

      {/* alerts */}
      <NetNode kind="user" x={USER[0]} y={USER[1]} size={70} label="you" tone="accent" show={s >= 3 && s <= 5} />
      {s === 3 && <Travel key="fc-mail" path={[[sx(FORECAST_DAY), sy(spend(FORECAST_DAY)) - 10], [USER[0] - 40, USER[1]]]} label="forecast alert" tone="danger" delay={1.2} duration={1.2} absorb />}
      <Label x={450} y={660} size="sm" tone="danger" wrap={760} show={s === 3} delay={2.4}>
        {`day ${FORECAST_DAY}: spend is ${fmt(spend(FORECAST_DAY))}, heading for ${fmt(spend(30))}`}
      </Label>
      {s === 4 && <Travel key="act-mail" path={[[sx(ACTUAL_DAY), sy(BUDGET) - 10], [USER[0] - 40, USER[1]]]} label="actual alert" tone="danger" delay={1.2} duration={1.2} absorb />}
      <Label x={450} y={660} size="sm" tone="danger" wrap={760} show={s === 4} delay={2}>
        {`alerts only warn: the server kept running to ${fmt(spend(30))}`}
      </Label>
      <Label x={450} y={660} size="sm" tone="accent" wrap={760} show={s === 5} delay={1}>
        {`you stop the server on day ${FORECAST_DAY}: the month ends at ${fmt(spend(FORECAST_DAY))}`}
      </Label>

      {/* step 6+: checklist */}
      {[
        ['1', 'create a budget with actual and forecast alerts'],
        ['2', 'delete what you created after each experiment'],
        ['3', 'check every Region you used'],
        ['4', 'protect the main sign-in (root user, MFA)'],
      ].map(([n, t], i) => (
        <g key={n}>
          <Box x={140} y={230 + i * 100} w={64} h={64} label={n} tone="accent" fill="soft" show={s >= 6} delay={0.2 + i * 0.25} />
          <Label x={200} y={230 + i * 100} size="sm" anchor="start" tone="ink" show={s >= 6} delay={0.3 + i * 0.25}>
            {t}
          </Label>
        </g>
      ))}
    </>
  );
}

export default defineChapter({
  title: 'Catch the bill early',
  steps: [
    { caption: 'An **AWS account** holds everything you create and receives **one bill**. You open it with an email, a password and a payment method.', duration: 8500 },
    { caption: 'New accounts get a limited **free tier**: small amounts of some services at no charge. You launch a tutorial server and stay inside it for ten days. Spend: $0.', duration: 9500 },
    { caption: 'On day 10 the free allowance runs out, but the forgotten server keeps running at about $1.20 a day (illustrative). Nothing switches off. The bill arrives at month end: **$24**.', duration: 11000 },
    { caption: 'Same month, but on day one you set an **AWS Budget** of $10. On day 14 spend is only $4.80, but the **forecast**, AWS\'s projection for the month, heads for $24, so a forecast alert emails you.', duration: 12000 },
    {
      caption: 'Ignore the email and the server keeps running. Around day 18 actual spend passes $10 and an **actual alert** fires. The month still ends at $24: an alert only **warns**.',
      duration: 11000,
      checkpoint: {
        prompt: 'The forecast alert arrives on day 14 and you do nothing. What happens to the server?',
        options: ['AWS stops it when spend reaches $10', 'It keeps running and billing', 'AWS deletes it at the end of the month'],
        answer: 1,
        explanation: 'Budget alerts send messages; they do not stop or delete resources. You have to act.',
      },
    },
    { caption: 'Act on the first alert instead: stop the server on day 14 and the month ends at **$4.80**. The alert bought you days to react.', duration: 9000 },
    { caption: 'Day one on a new account: create a budget with actual and forecast alerts, delete what you finish with, check **every Region** you used, and protect the main sign-in.', duration: 10000 },
    { caption: 'The interview answer: the free tier is a limited allowance, not a cap. I set a budget with actual and forecast alerts on day one, and because alerts only warn, I delete unused resources and check every Region.', duration: 11500 },
  ],
  Scene,
});
