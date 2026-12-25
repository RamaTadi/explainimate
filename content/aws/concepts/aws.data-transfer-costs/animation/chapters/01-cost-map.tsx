'use client';
import { Arrow, Box, Label, Meter, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   app servers info · other services and databases success · NAT gateway warning
 *   S3 and the internet muted · free paths success · priced paths danger · the fix accent
 * Price tags are relative ($ < $$ < $$$); real per-GB prices vary by region and change.
 */

const APP: Point = [130, 330];
const SVC_A: Point = [130, 510];
const SVC_B: Point = [570, 330];
const NAT: Point = [570, 510];
const S3: Point = [880, 250];
const NET: Point = [880, 560];

function Tag({ at, text, tone, show, delay = 0 }: { at: Point; text: string; tone: 'success' | 'danger' | 'accent'; show: boolean; delay?: number }) {
  return <Box x={at[0]} y={at[1]} w={Math.max(70, text.length * 13 + 24)} h={34} label={text} labelSize="xs" mono tone={tone} fill="solid" show={show} delay={delay} />;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const map = s <= 7;
  const fixed = s >= 5;
  const fixed2 = s >= 6;
  const natAZ: Point = fixed2 ? [310, 510] : NAT;
  // illustrative relative monthly transfer bill
  const bill = c.pick({ 0: 0, 1: 0, 2: 0.15, 3: 0.7, 4: 1, 5: 0.55, 6: 0.3 });

  return (
    <>
      <SceneTitle sub="moving data costs money, but not the same everywhere">Data transfer costs</SceneTitle>

      <Swimlane x={30} y={200} w={380} h={455} title="AZ-a" tone="ink" show={map} />
      <Swimlane x={430} y={200} w={300} h={455} title="AZ-b" tone="ink" show={map} />
      <Label x={380} y={672} size="xs" tone="faint" show={map}>one VPC, one region</Label>

      <NetNode kind="server" x={APP[0]} y={APP[1]} size={74} tone="info" show={map} />
      <Label x={APP[0] - 48} y={APP[1]} size="sm" anchor="end" show={map}>app</Label>
      <NetNode kind="db" x={SVC_A[0]} y={SVC_A[1]} size={74} label="service, AZ-a" tone="success" show={map} />
      <NetNode kind="db" x={SVC_B[0]} y={SVC_B[1]} size={74} label="service, AZ-b" tone="success" show={map} />
      <NetNode kind="lb" x={natAZ[0]} y={natAZ[1]} size={74} label={fixed2 ? 'NAT, AZ-a' : 'NAT gateway'} tone="warning" show={map} />
      <NetNode kind="storage" x={S3[0]} y={S3[1]} size={80} label="S3" tone="muted" show={map} />
      <NetNode kind="user" x={NET[0]} y={NET[1]} size={74} label="internet users" tone="muted" show={map} />

      {/* 0: inbound is free */}
      {s === 0 && <Travel key="in" path={[[NET[0] - 40, NET[1] - 10], [APP[0] + 40, APP[1] + 10]]} label="upload in" tone="success" duration={1.8} delay={0.4} absorb />}
      <Tag at={[870, 420]} text="in: free" tone="success" show={s === 0} delay={1.6} />

      {/* 1: same AZ */}
      <Arrow from={[APP[0], APP[1] + 40]} to={[SVC_A[0], SVC_A[1] - 40]} tone="success" head="both" show={map && s >= 1} />
      {s === 1 && <Travel key="same" path={[[APP[0], APP[1] + 40], [SVC_A[0], SVC_A[1] - 40]]} label="GB" tone="success" duration={0.8} delay={0.3} absorb />}
      <Tag at={[APP[0] + 75, (APP[1] + SVC_A[1]) / 2]} text="free" tone="success" show={map && s >= 1} delay={s === 1 ? 1 : 0} />

      {/* 2: cross-AZ */}
      <Arrow from={[APP[0] + 40, APP[1]]} to={[SVC_B[0] - 40, SVC_B[1]]} tone={fixed2 ? 'faint' : 'danger'} dashed={fixed2} head="both" show={map && s >= 2} />
      {s === 2 && <Travel key="x1" path={[[APP[0] + 40, APP[1] - 12], [SVC_B[0] - 40, SVC_B[1] - 12]]} label="GB" tone="danger" duration={1} delay={0.3} absorb />}
      {s === 2 && <Travel key="x2" path={[[SVC_B[0] - 40, SVC_B[1] + 12], [APP[0] + 40, APP[1] + 12]]} label="GB" tone="danger" duration={1} delay={1.5} absorb />}
      <Tag at={[300, APP[1] - 36]} text="$ each way" tone="danger" show={s >= 2 && s <= 4} delay={s === 2 ? 1.2 : 0} />

      {/* 3: through the NAT gateway to S3 */}
      <Arrow from={[APP[0] + 36, APP[1] + 20]} to={[natAZ[0] - 40, natAZ[1] - 10]} tone={fixed ? 'faint' : 'danger'} dashed={fixed} show={map && s >= 3} />
      <Arrow from={[natAZ[0] + 38, natAZ[1] - 20]} to={[S3[0] - 44, S3[1] + 24]} tone={fixed ? 'faint' : 'danger'} dashed={fixed} show={map && s >= 3} />
      {s === 3 && <Travel key="nat" path={[[APP[0] + 36, APP[1] + 20], [NAT[0] - 40, NAT[1] - 10], [NAT[0] + 38, NAT[1] - 20], [S3[0] - 44, S3[1] + 24]]} label="S3 GET" tone="danger" duration={2.4} delay={0.3} absorb />}
      <Tag at={[NAT[0], NAT[1] + 95]} text="$$ per GB processed" tone="danger" show={map && s >= 3 && !fixed} delay={s === 3 ? 1.6 : 0} />

      {/* 4: internet egress */}
      <Arrow from={[SVC_B[0] + 40, SVC_B[1] + 20]} to={[NET[0] - 40, NET[1] - 20]} tone={fixed2 ? 'accent' : 'danger'} show={map && s >= 4} />
      {s === 4 && <Travel key="out" path={[[SVC_B[0] + 40, SVC_B[1] + 20], [NET[0] - 40, NET[1] - 20]]} label="response" tone="danger" duration={1.4} delay={0.3} absorb />}
      <Tag at={[860, 450]} text={fixed2 ? 'via CloudFront' : '$$$ out'} tone={fixed2 ? 'accent' : 'danger'} show={map && s >= 4} delay={s === 4 ? 1.4 : 0} />

      {/* 5: the S3 gateway endpoint */}
      <Arrow from={[APP[0] + 20, APP[1] - 40]} to={[S3[0] - 44, S3[1] - 6]} tone="accent" show={map && fixed} delay={s === 5 ? 0.4 : 0} />
      {s === 5 && <Travel key="gw" path={[[APP[0] + 20, APP[1] - 40], [S3[0] - 44, S3[1] - 6]]} label="S3 GET" tone="accent" duration={1.4} delay={1.2} absorb />}
      <Tag at={[560, 165]} text="S3 gateway endpoint: free" tone="accent" show={map && fixed} delay={s === 5 ? 1 : 0} />

      <Meter x={260} y={722} w={480} value={bill} tone={fixed ? 'accent' : 'danger'} label="monthly transfer bill (illustrative)" duration={1.2} delay={s === 5 || s === 6 ? 1.6 : 1} show={map} />
    </>
  );
}

export default defineChapter({
  title: 'The cost map',
  steps: [
    {
      caption: 'Data you move inside AWS, or send out of it, is billed per gigabyte (GB), but the price depends on **where** it goes. Data coming **in** from the internet is free.',
      duration: 9500,
      notes: 'Relative prices only. Example list prices (us-east-1, check the current pricing page): cross-AZ about 0.01 USD per GB in each direction; NAT gateway processing about 0.045 USD per GB plus an hourly charge; internet egress about 0.09 USD per GB at the first tier.',
    },
    {
      caption: 'Traffic between resources in the **same Availability Zone** (AZ), using private addresses, is free.',
      duration: 7000,
    },
    {
      caption: 'Traffic **between AZs** is charged per GB, and in **each direction**. Chatty services spread across AZs, or database replication, can quietly add up.',
      duration: 10000,
    },
    {
      caption: 'A private app downloads lots of files from S3 through a **NAT gateway** (the box that lets private servers reach out). NAT charges for **every GB it processes**, on top of the cross-AZ hop when the NAT sits in another AZ. This is the classic surprise bill.',
      duration: 13500,
    },
    {
      caption: 'Data sent **out to the internet**, such as responses to users, is usually the most expensive per GB.',
      duration: 8500,
    },
    {
      caption: 'The fix for the biggest line: an **S3 gateway endpoint**, a route that sends S3 traffic straight to S3 inside AWS, skipping the NAT. It has no per-GB charge, so that NAT fee disappears.',
      duration: 12000,
      checkpoint: {
        prompt: 'A private app pulls terabytes from S3 in the same region through a NAT gateway. Cheapest fix?',
        options: ['A bigger NAT gateway', 'An S3 gateway endpoint, so the traffic skips the NAT', 'Move the app to a public subnet'],
        answer: 1,
        explanation: 'A gateway endpoint for S3 adds a route that sends S3 traffic straight to S3 inside AWS. It has no per-GB charge, so the NAT processing fee for that traffic disappears.',
      },
    },
    {
      caption: 'More fixes: one NAT gateway per AZ so traffic never crosses AZs to reach it, keep chatty services in the same AZ, and put **CloudFront** in front, which caches content near users and is often cheaper for data going out.',
      duration: 13000,
    },
    {
      caption: 'The interview answer: same-AZ is free; cross-AZ costs each way; NAT adds a per-GB fee; internet egress costs most. Find the expensive flows in Cost Explorer by usage type and in VPC Flow Logs, then reroute: gateway endpoints, NAT per AZ, AZ-local traffic, CloudFront.',
      duration: 14000,
    },
  ],
  Scene,
});
