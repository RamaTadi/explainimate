'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   account and its resources ink · logs in flight muted · a service while it is in focus accent
 *   findings / problems danger · Security Hub (the central view) success
 * The findings are illustrative.
 */

const ACCT = { x: 300, y: 420, w: 420, h: 330 };
const EC2: [number, number] = [410, 320];
const S3: [number, number] = [190, 400];
const LOGS: [number, number] = [300, 530];
const SVC_X = 760;
const SVC = [
  { id: 'GuardDuty', sub: 'threats in activity', y: 210 },
  { id: 'Inspector', sub: 'known software flaws', y: 340 },
  { id: 'Config', sub: 'settings vs rules', y: 470 },
];
const HUB: [number, number] = [760, 640];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const focus = c.pick({ 0: -1, 1: 0, 2: 1, 3: 2, 4: -1 });
  const svcTone = (i: number): Tone => (focus === i ? 'accent' : 'ink');

  return (
    <>
      <SceneTitle sub="each service answers a different question">Four lenses over one account</SceneTitle>

      {/* the account */}
      <Box x={ACCT.x} y={ACCT.y} w={ACCT.w} h={ACCT.h} tone="ink" fill="none" dashed show={diagram} />
      <Label x={ACCT.x - ACCT.w / 2 + 20} y={ACCT.y - ACCT.h / 2 + 28} size="sm" anchor="start" tone="muted" show={diagram}>your account</Label>
      <NetNode kind="server" x={EC2[0]} y={EC2[1]} size={80} label="EC2 server" tone={s === 2 ? 'danger' : 'ink'} glow={s === 2} show={diagram} />
      <NetNode kind="storage" x={S3[0]} y={S3[1]} size={80} label="S3 bucket" tone={s === 3 ? 'danger' : 'ink'} glow={s === 3} show={diagram} />
      <Box x={LOGS[0]} y={LOGS[1]} w={320} h={52} label="CloudTrail, flow + DNS logs" labelSize="xs" tone="muted" show={diagram} />

      {/* step 0: three problems nobody has noticed */}
      <Label x={EC2[0] - 120} y={320} size="xs" tone="danger" show={s === 0} delay={0.4}>old library</Label>
      <Label x={300} y={420} size="xs" tone="danger" show={s === 0} delay={0.8}>made public</Label>
      <Label x={ACCT.x} y={610} size="xs" tone="danger" show={s === 0} delay={1.2}>key used from an unknown IP</Label>

      {/* the three lenses */}
      {SVC.map((v, i) => (
        <Box key={v.id} x={SVC_X} y={v.y} w={260} h={80} label={v.id} sub={v.sub} tone={svcTone(i)} glow={focus === i} show={diagram && s >= i + 1} />
      ))}

      {/* step 1: GuardDuty reads the logs */}
      <Travel key={`gd${s}`} path={[[LOGS[0] + 160, LOGS[1]], [SVC_X - 130, SVC[0]!.y]]} label="events" size="xs" tone="muted" absorb show={s === 1} delay={0.3} duration={1.6} />
      <Label x={SVC_X} y={SVC[0]!.y + 70} size="xs" tone="danger" wrap={300} show={s === 1} delay={2}>finding: key used from an unusual IP</Label>

      {/* step 2: Inspector scans the server */}
      <Arrow from={[SVC_X - 130, SVC[1]!.y]} to={[EC2[0] + 50, EC2[1]]} tone="accent" dashed label="scan" show={s === 2} delay={0.3} />
      <Label x={SVC_X} y={SVC[1]!.y + 70} size="xs" tone="danger" wrap={300} show={s === 2} delay={1.6}>finding: library with a known flaw (CVE)</Label>

      {/* step 3: Config records the bucket's settings */}
      <Arrow from={[SVC_X - 130, SVC[2]!.y]} to={[S3[0] + 50, S3[1] + 20]} tone="accent" dashed label="record" show={s === 3} delay={0.3} />
      <Label x={SVC_X} y={SVC[2]!.y + 70} size="xs" tone="danger" wrap={300} show={s === 3} delay={1.6}>non-compliant: bucket public at 14:02</Label>

      {/* step 4: Security Hub collects everything */}
      <NetNode kind="cloud" x={HUB[0]} y={HUB[1]} size={80} label="Security Hub" tone="success" glow={s === 4} show={s >= 4 && diagram} />
      {SVC.map((v, i) => (
        <Travel key={`hub${i}-${s}`} path={[[SVC_X + 130, v.y], [940, v.y], [940, HUB[1]], [HUB[0] + 45, HUB[1]]]} label="finding" size="xs" tone="danger" absorb show={s === 4} delay={0.3 + i * 0.5} duration={1.8} />
      ))}

      {/* step 5: Config + CloudTrail answer "what changed and who" */}
      <Label x={SVC_X} y={SVC[2]!.y + 70} size="xs" tone="ink" wrap={300} show={s === 5}>Config: what changed (state)</Label>
      <Label x={ACCT.x} y={620} size="xs" tone="ink" show={s === 5} delay={0.4}>CloudTrail: who did it (action)</Label>
      <Arrow from={[SVC_X - 130, SVC[2]!.y + 10]} to={[LOGS[0] + 165, LOGS[1]]} tone="muted" dashed show={s === 5} delay={0.6} />

      {/* step 6: summary */}
      <Table
        x={80}
        y={210}
        colW={[250, 590]}
        columns={['service', 'question it answers']}
        rows={[
          ['GuardDuty', 'Is someone attacking us right now?'],
          ['Inspector', 'What known flaws could be attacked?'],
          ['Config', 'Are settings within our rules?'],
          ['Security Hub', 'What are all the findings, ranked?'],
        ]}
        rowH={66}
        show={s === 6}
        stagger={0.3}
      />

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        GuardDuty finds threats in logs, Inspector finds vulnerable software, Config flags settings that break rules, Security Hub gathers it all.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Four lenses over one account',
  steps: [
    { caption: 'Three problems hide in this account: a server runs an old library, a bucket was made public, and an access key is being used from an unknown address. CloudTrail recorded the calls, but nobody is reading.', duration: 12500 },
    { caption: '**GuardDuty** is **threat detection**. It continuously reads CloudTrail events, network flow records and DNS lookups, compares them with known attack patterns, and raises a finding: a key is being used from an unusual IP.', duration: 13000 },
    { caption: '**Inspector** is **vulnerability scanning**. It scans servers, container images and functions for software with known flaws, publicly listed as **CVEs**, and finds the old library before an attacker does.', duration: 12000 },
    {
      caption: '**Config** records every resource\'s settings each time they change and checks them against **rules**. The bucket became public at 14:02, which breaks the rule, so it is **non-compliant**.',
      duration: 12500,
      checkpoint: {
        prompt: 'Which service flags the bucket that was made public as breaking a company rule?',
        options: ['GuardDuty', 'Inspector', 'Config'],
        answer: 2,
        explanation: 'A public bucket is a configuration problem, not attack traffic or vulnerable software. Config records the setting and evaluates it against your rules.',
      },
    },
    { caption: '**Security Hub** gathers findings from all of them, across accounts, ranks them by severity and runs its own best-practice checks. The security team works from one list instead of many consoles.', duration: 12000 },
    { caption: 'Config and CloudTrail pair up: Config shows **what changed** in a resource\'s state, CloudTrail shows **who** made the call that changed it.', duration: 10000 },
    { caption: 'Each lens answers one question. None of them fixes anything by itself, but findings can trigger automatic fixes, such as a function that makes the bucket private again.', duration: 11000 },
    { caption: 'The interview answer: GuardDuty detects threats from activity logs, Inspector scans workloads for known vulnerabilities, Config tracks settings over time against rules, and Security Hub collects every finding in one prioritised view.', duration: 13000 },
  ],
  Scene,
});
