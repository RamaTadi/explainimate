'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   backups accent · database copy success · servers info · switched off faint
 *   cost warning · recovery time danger · the chosen rung glows
 * Cost and recovery-time bars are relative and illustrative.
 */

type Part = 'off' | 'on' | 'small' | 'full';
interface Rung {
  k: string;
  name: string;
  parts: [Part, Part, Part];
  cost: number;
  time: number;
  timeLabel: string;
  rpo: string;
}
const RUNGS: Rung[] = [
  { k: 'br', name: 'backup and\nrestore', parts: ['on', 'off', 'off'], cost: 0.1, time: 1, timeLabel: 'hours', rpo: 'hours' },
  { k: 'pl', name: 'pilot light', parts: ['on', 'on', 'off'], cost: 0.35, time: 0.5, timeLabel: 'tens of min', rpo: 'minutes' },
  { k: 'ws', name: 'warm standby', parts: ['on', 'on', 'small'], cost: 0.6, time: 0.2, timeLabel: 'minutes', rpo: 'seconds' },
  { k: 'ms', name: 'multi-site\nactive/active', parts: ['on', 'on', 'full'], cost: 1, time: 0.04, timeLabel: 'near zero', rpo: 'near zero' },
];
const ROW0 = 285;
const ROW_H = 102;
const PART_X = [345, 450, 555];
const PART_TONE = ['accent', 'success', 'info'] as const;
const PART_NAME = ['backups', 'database', 'servers'];
const COST_X = 640;
const TIME_X = 790;
const BAR_W = 120;

function partLabel(p: Part, i: number) {
  if (p === 'off') return i === 1 ? 'none' : 'off';
  if (i === 0) return 'copied';
  if (i === 1) return 'live copy';
  return p === 'small' ? 'small' : 'full size';
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const shown = (i: number) => s >= i + 1;
  const focusRow = s >= 1 && s <= 4 ? s - 1 : s === 5 ? 1 : -1;

  return (
    <>
      <SceneTitle sub="how much of the app to keep ready in a second region">Disaster recovery strategies</SceneTitle>

      {/* step 0: the setup */}
      <NetNode kind="cloud" x={300} y={380} size={110} label="region A: live app" tone="info" show={s === 0} />
      <NetNode kind="cloud" x={700} y={380} size={110} label="region B: recovery" tone="faint" show={s === 0} delay={0.6} />
      <Arrow from={[365, 380]} to={[635, 380]} tone="accent" dashed label="?" show={s === 0} delay={1} />
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 0} delay={1.4}>
        more ready in region B = faster recovery, bigger bill
      </Label>

      {/* column headers */}
      <Label x={450} y={170} size="xs" tone="faint" show={s >= 1}>
        kept in the recovery region
      </Label>
      {PART_NAME.map((n, i) => (
        <Label key={n} x={PART_X[i]!} y={205} size="xs" tone={PART_TONE[i]} show={s >= 1}>
          {n}
        </Label>
      ))}
      <Label x={COST_X} y={205} size="xs" tone="warning" anchor="start" show={s >= 1}>
        cost
      </Label>
      <Label x={TIME_X} y={205} size="xs" tone="danger" anchor="start" show={s >= 1}>
        recovery
      </Label>

      {/* the rungs */}
      {RUNGS.map((r, ri) => {
        const y = ROW0 + ri * ROW_H;
        const show = shown(ri) && s <= 6;
        const dim = focusRow >= 0 && focusRow !== ri;
        const op = dim ? 0.3 : 1;
        return (
          <g key={r.k} style={{ opacity: op, transition: 'opacity 0.5s' }}>
            <Box x={500} y={y} w={920} h={92} tone={s === 5 && ri === 1 ? 'success' : 'faint'} fill="none" radius={14} show={show} glow={s === 5 && ri === 1} glowTone="success" />
            <Label x={60} y={y} size="sm" anchor="start" weight={650} show={show}>
              {r.name}
            </Label>
            {r.parts.map((p, pi) => (
              <Box
                key={pi}
                x={PART_X[pi]!}
                y={y}
                w={96}
                h={52}
                tone={p === 'off' ? 'faint' : PART_TONE[pi]}
                fill={p === 'off' ? 'none' : p === 'full' ? 'solid' : 'soft'}
                dashed={p === 'off'}
                label={partLabel(p, pi)}
                labelSize="xs"
                show={show}
                delay={s === ri + 1 ? 0.3 + pi * 0.35 : 0}
              />
            ))}
            <Meter x={COST_X} y={y - 7} w={BAR_W} h={14} value={show ? r.cost : 0} tone="warning" show={show} delay={s === ri + 1 ? 1.4 : 0} />
            <Meter x={TIME_X} y={y - 30} w={BAR_W} h={14} value={show ? r.time : 0} tone="danger" show={show} delay={s === ri + 1 ? 1.8 : 0} />
            <Label x={TIME_X} y={y + 2} size="xs" tone="danger" anchor="start" show={show} delay={s === ri + 1 ? 2 : 0}>
              {`RTO ${r.timeLabel}`}
            </Label>
            <Label x={TIME_X} y={y + 28} size="xs" tone="muted" anchor="start" show={show} delay={s === ri + 1 ? 2.2 : 0}>
              {`RPO ${r.rpo}`}
            </Label>
          </g>
        );
      })}

      <Label x={500} y={700} size="sm" tone="ink" weight={650} wrap={900} show={s === 5} delay={0.8}>
        target RTO 1 hour, RPO 5 minutes → pilot light is the cheapest that fits
      </Label>
      <Label x={500} y={700} size="sm" tone="ink" weight={650} wrap={900} show={s >= 6}>
        pick the cheapest rung that meets the RTO and RPO
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Four rungs',
  steps: [
    {
      caption: 'Your app runs in region A. If the whole region fails, you recover in region B. A **disaster recovery (DR) strategy** decides how much of the app you keep ready in B ahead of time.',
      duration: 10500,
    },
    {
      caption: '**Backup and restore**: only backups are copied to region B. After a disaster you build the database and servers from scratch and restore the data. Cheapest, but recovery takes hours and you lose everything since the last backup.',
      duration: 13000,
    },
    {
      caption: '**Pilot light**: a live copy of the database runs in region B, kept up to date all the time, but the servers are switched off. Recovery means starting the servers and pointing traffic at them: tens of minutes.',
      duration: 13000,
    },
    {
      caption: '**Warm standby**: everything runs in region B, just at a small size. It could serve traffic right away; recovery means scaling it up and switching traffic over: minutes.',
      duration: 11500,
    },
    {
      caption: '**Multi-site active/active**: region B runs at full size and already serves real users. If A fails, B simply takes all of the traffic. Near-zero downtime, at roughly double the cost.',
      duration: 11500,
    },
    {
      caption: 'Climbing the ladder, cost rises and recovery time falls. So you start from the business targets and choose the **cheapest rung that meets them**.',
      duration: 12000,
      checkpoint: {
        prompt: 'The business needs RTO of 1 hour and RPO of 5 minutes, at the lowest cost. Which strategy?',
        options: ['Backup and restore', 'Pilot light', 'Multi-site active/active'],
        answer: 1,
        explanation: 'Backups lose hours of data and take hours to restore. Pilot light keeps a live database copy (minutes of data loss) and starts servers in tens of minutes, well within an hour, for far less than a second full-size site.',
      },
    },
    {
      caption: 'The interview answer: the four strategies trade cost for recovery speed. Backup and restore is cheapest and slowest; pilot light keeps data live with servers off; warm standby keeps a small working copy; multi-site runs both regions fully. Match the strategy to RTO and RPO.',
      duration: 13500,
    },
  ],
  Scene,
});
