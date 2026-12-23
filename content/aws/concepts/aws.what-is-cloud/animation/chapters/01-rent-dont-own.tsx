'use client';
import { Arrow, Box, Brace, Label, Meter, NetNode, SceneTitle, Timeline, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   you (what you manage) accent · the provider (AWS) info · money / the bill warning
 * Hours and costs are illustrative.
 */

const LAYERS = ['your application', 'your data', 'runtime', 'operating system', 'virtual servers', 'hardware, building'];
// how many layers (counted from the bottom) the provider manages, per column
const COLS = [
  { k: 'onprem', name: 'on-premises', ex: 'your own room', provider: 0 },
  { k: 'iaas', name: 'IaaS', ex: 'e.g. EC2', provider: 2 },
  { k: 'paas', name: 'PaaS', ex: 'e.g. Elastic Beanstalk', provider: 4 },
  { k: 'saas', name: 'SaaS', ex: 'e.g. web email', provider: 6 },
];
const LX = 60;
const CX = (i: number) => 380 + i * 170;
const RY = (r: number) => 236 + r * 62;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const own = s === 0;
  const rent = s === 1 || s === 2;
  const stack = s >= 3;
  const cols = c.pick({ 3: 1, 4: 2, 5: 3, 6: 4 });

  return (
    <>
      <SceneTitle sub={stack ? 'who manages each layer of the stack' : own ? 'the old way: buy and run it yourself' : 'the cloud way: rent it over the internet'}>
        What cloud computing is
      </SceneTitle>

      {/* step 0: owning a data centre */}
      <Box x={330} y={390} w={480} h={330} tone="muted" dashed show={own} tag="your own server room" />
      {[0, 1, 2].map((i) => (
        <NetNode key={`own-${i}`} kind="server" x={210 + i * 120} y={350} size={86} tone="muted" show={own} delay={0.2 + i * 0.2} />
      ))}
      <Label x={330} y={470} size="sm" tone="muted" show={own} delay={0.8}>
        power · cooling · staff · spare parts
      </Label>
      <Label x={330} y={515} size="sm" tone="muted" show={own} delay={1.1}>
        new hardware takes weeks
      </Label>
      <Meter x={640} y={330} w={300} value={own ? 0.85 : 0} tone="warning" label="paid up front (illustrative)" duration={2} delay={0.6} show={own} />
      <Label x={790} y={420} size="sm" tone="danger" wrap={300} show={own} delay={2} >
        paid even when the servers sit idle
      </Label>

      {/* steps 1-2: renting from the cloud */}
      <NetNode kind="cloud" x={230} y={330} size={130} label="AWS data centres" sub="the provider owns them" tone="info" show={rent} glow={s === 1} />
      <NetNode kind="user" x={790} y={330} size={100} label="you" tone="accent" show={rent} />
      <Arrow from={[300, 330]} to={[735, 330]} tone="faint" dashed head="none" show={rent} />
      <Label x={515} y={300} size="xs" tone="faint" show={rent}>
        the internet
      </Label>
      {s === 1 && <Travel key="ask" path={[[735, 330], [300, 330]]} label="1 server, please" tone="accent" delay={0.4} duration={1.4} absorb />}
      {s === 1 && <Travel key="give" path={[[300, 362], [735, 362]]} label="server ready" tone="info" delay={2.0} duration={1.4} absorb />}
      <Label x={515} y={480} size="sm" tone="ink" show={s === 1} delay={3.4}>
        ready in minutes, no hardware to buy
      </Label>
      <Timeline
        x={90}
        y={480}
        w={820}
        labelW={210}
        laneH={62}
        domain={[0, 24]}
        ticks={[0, 6, 12, 18, 24]}
        tickFormat={(v) => `${v}h`}
        lanes={[
          { id: 'run', label: 'server on', segments: [{ start: 9, end: 17, tone: 'accent', label: 'running' }] },
          { id: 'bill', label: 'you pay', segments: [{ start: 9, end: 17, tone: 'warning', label: '8 hours' }] },
        ]}
        show={s === 2}
        delay={0.3}
      />
      <Label x={500} y={665} size="sm" tone="muted" show={s === 2} delay={1.4}>
        stop the server and the bill stops (illustrative day)
      </Label>

      {/* steps 3+: the stack */}
      {LAYERS.map((ly, r) => (
        <Label key={`l-${r}`} x={LX} y={RY(r)} size="sm" anchor="start" tone="muted" show={stack}>
          {ly}
        </Label>
      ))}
      {COLS.map((col, i) => (
        <g key={col.k}>
          <Label x={CX(i)} y={168} size="sm" weight={650} tone={s >= 3 + i ? 'ink' : 'faint'} show={stack && i < cols}>
            {col.name}
          </Label>
          <Label x={CX(i)} y={198} size="xs" tone="faint" show={stack && i < cols}>
            {col.ex}
          </Label>
          {LAYERS.map((_, r) => {
            const byProvider = r >= LAYERS.length - col.provider;
            return (
              <Box
                key={`${col.k}-${r}`}
                x={CX(i)}
                y={RY(r)}
                w={150}
                h={50}
                tone={byProvider ? 'info' : 'accent'}
                fill="soft"
                label={byProvider ? (col.k === 'saas' ? 'provider' : 'AWS') : 'you'}
                labelSize="sm"
                show={stack && i < cols}
                delay={0.15 + (LAYERS.length - r) * 0.08}
                glow={s === 3 + i && s < 7}
                glowTone={byProvider ? 'info' : 'accent'}
              />
            );
          })}
        </g>
      ))}
      <Brace x1={300} x2={970} y={630} label="less to run and patch, but less control" tone="muted" show={s >= 7} />
      <Label x={500} y={720} size="sm" tone="ink" show={s >= 7} delay={0.6}>
        pick the most managed option that still gives the control you need
      </Label>
    </>
  );
}

export default defineChapter({
  title: "Rent, don't own",
  steps: [
    { caption: 'The old way: a company **buys** servers up front and runs its own server room, paying for power, cooling and staff. New hardware takes weeks, and you pay even when the machines sit idle.', duration: 10000 },
    { caption: '**Cloud computing**: a provider such as AWS (Amazon Web Services) owns the buildings and machines. You ask for a server over the internet and it is ready in minutes.', duration: 9500 },
    { caption: 'You **pay per use**: the server here runs for 8 hours, so you pay for 8 hours. Stop it and the bill stops. No big up-front purchase.', duration: 9000 },
    { caption: 'Every app needs the same **stack** of layers, from the building and hardware up to your application. On-premises (your own building), **you** manage every layer.', duration: 10000 },
    { caption: '**IaaS** (infrastructure as a service), such as EC2: AWS runs the hardware and the **virtual servers** (one physical machine split into isolated machines). You install and patch the operating system and everything above it.', duration: 11000 },
    {
      caption: '**PaaS** (platform as a service), such as Elastic Beanstalk: AWS also runs the operating system and the **runtime** (the language and libraries your code needs). You bring only your app and its data.',
      duration: 11000,
      checkpoint: {
        prompt: 'In PaaS the provider also runs the operating system and the runtime. Which layers are left for you?',
        options: ['All six layers', 'Only your application and your data', 'Nothing at all'],
        answer: 1,
        explanation: 'PaaS takes everything up to the runtime off your hands. You still write the app and own its data.',
      },
    },
    { caption: '**SaaS** (software as a service), such as web email: the provider runs the whole application. You just sign in and use it.', duration: 8500 },
    { caption: 'The interview answer: cloud computing is renting IT resources over the internet, on demand, paid per use. Moving from IaaS to PaaS to SaaS, the provider runs more of the stack: less work for you, less control.', duration: 11500 },
  ],
  Scene,
});
