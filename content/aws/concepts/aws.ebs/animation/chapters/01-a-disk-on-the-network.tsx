'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   AZ lanes ink / muted · instances ink (terminated danger) · EBS volume accent · copies inside the AZ faint
 *   data in flight warning · snapshot info · refused attach danger
 * Steps: 0 volume attached · 1 lives on the network, copied in the AZ · 2 terminate (checkpoint)
 *        3 volume survives · 4 attach to a new instance · 5 other AZ refused · 6 snapshot moves it · 7 summary
 */

const I1: [number, number] = [160, 290];
const I2: [number, number] = [480, 290];
const VOL: [number, number] = [320, 500];
const IB: [number, number] = [810, 290];
const VB: [number, number] = [810, 520];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 6;
  const attachedTo = c.pick<[number, number] | null>({ 0: I1, 2: I1, 3: null, 4: I2 });
  const i1Gone = s >= 3 && main;

  return (
    <>
      <SceneTitle sub="a virtual disk that lives apart from the server">EBS volumes</SceneTitle>

      <Swimlane x={40} y={150} w={600} h={500} title="Availability Zone a" tone="ink" show={main} />
      <Swimlane x={660} y={150} w={300} h={500} title="Availability Zone b" tone="muted" show={main && s >= 5} />

      <NetNode kind="server" x={I1[0]} y={I1[1]} size={90} label="instance 1" sub={i1Gone ? 'terminated' : undefined} tone={i1Gone ? 'danger' : 'ink'} glow={s === 3} show={main} />
      <NetNode kind="server" x={I2[0]} y={I2[1]} size={90} label="instance 2" tone="ink" glow={s === 4} show={main && s >= 4} />

      {/* the copies inside the AZ */}
      <Box x={VOL[0] + 24} y={VOL[1] + 24} w={240} h={110} tone="faint" fill="surface" show={main && s >= 1} />
      <Box x={VOL[0] + 12} y={VOL[1] + 12} w={240} h={110} tone="faint" fill="surface" show={main && s >= 1} />
      <Box x={VOL[0]} y={VOL[1]} w={240} h={110} tag="EBS volume" label="orders.db" sub="100 GB" mono labelSize="sm" tone="accent" fill="soft" glow={s === 3} show={main} />
      <Label x={VOL[0]} y={VOL[1] + 115} size="xs" tone="faint" show={main && s >= 1} delay={0.4}>
        copied on several devices, inside this AZ only
      </Label>

      {attachedTo && <Arrow key={`att-${attachedTo[0]}`} from={[VOL[0] + (attachedTo === I1 ? -60 : 60), VOL[1] - 75]} to={[attachedTo[0], attachedTo[1] + 75]} tone="accent" head="both" label={attachedTo === I1 ? "network" : undefined} labelSize="xs" show={main} delay={s === 4 ? 0.4 : 0} />}
      {s === 0 && <Travel key="w" path={[[I1[0], I1[1] + 75], [VOL[0] - 60, VOL[1] - 75]]} label="write" size="xs" tone="warning" absorb duration={1.1} delay={0.6} />}
      {s === 4 && <Travel key="r" path={[[VOL[0] + 60, VOL[1] - 75], [I2[0], I2[1] + 75]]} label="orders.db" size="xs" tone="warning" absorb duration={1.1} delay={1.4} />}
      <Label x={VOL[0]} y={420} size="sm" tone="success" show={s === 3} delay={1}>
        detached, data intact
      </Label>

      {/* other AZ */}
      <NetNode kind="server" x={IB[0]} y={IB[1]} size={90} label="instance 3" tone="ink" show={main && s >= 5} />
      {s === 5 && <Travel key="x" path={[[VOL[0] + 120, VOL[1] - 20], [IB[0] - 50, IB[1] + 60]]} until={0.55} label="attach?" size="xs" tone="danger" duration={1.2} delay={0.4} />}
      <Label x={IB[0]} y={440} size="sm" tone="danger" wrap={260} show={s === 5} delay={1.6}>
        refused: volume lives in AZ a
      </Label>
      <Box x={500} y={695} w={500} h={52} label="snapshot (stored across the region)" labelSize="sm" tone="info" fill="soft" show={s === 6} />
      {s === 6 && <Travel key="sn1" path={[[VOL[0], VOL[1] + 55], [VOL[0], 670]]} size="xs" tone="info" absorb duration={0.9} delay={0.3} />}
      {s === 6 && <Travel key="sn2" path={[[750, 695], [VB[0], 695], [VB[0], VB[1] + 50]]} size="xs" tone="info" absorb duration={1.1} delay={1.4} />}
      <Box x={VB[0]} y={VB[1]} w={220} h={100} tag="new volume" label="orders.db" mono labelSize="sm" tone="accent" fill="soft" show={s === 6} delay={2.4} />
      <Arrow from={[VB[0], VB[1] - 80]} to={[IB[0], IB[1] + 75]} tone="accent" head="both" show={s === 6} delay={2.8} />

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        EBS: a network disk whose data outlives the instance and can move to another instance. It is copied within one AZ and attaches only there; snapshots move it.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A disk on the network',
  steps: [
    { caption: '**EBS** (Elastic Block Store) gives an instance a **volume**: a virtual disk it formats and uses like a hard drive. Instance 1 writes its database file to it.', duration: 10500 },
    { caption: 'The volume is **not inside the server**. It lives on AWS storage servers, reached over the network, and AWS keeps **copies on several devices inside this Availability Zone**, so one failed disk loses nothing.', duration: 13000 },
    {
      caption: 'Now instance 1 is **terminated**. This volume is a data volume, not the root disk, so it is set to be kept.',
      duration: 8500,
      checkpoint: {
        prompt: 'Instance 1 is terminated. What happens to the data on this EBS volume?',
        options: ['It is lost with the instance', 'It survives, detached, ready to attach elsewhere', 'It moves to S3 automatically'],
        answer: 1,
        explanation: 'The volume has its own life. Only volumes set to delete on termination (by default, the root volume) are removed.',
      },
    },
    { caption: 'The instance is gone, but the volume **survives**, detached, with its data intact. Only volumes set to delete on termination are removed, which by default is just the root volume.', duration: 11500 },
    { caption: 'Attach it to **instance 2** and the database file is right there. A volume is normally attached to one instance at a time.', duration: 9500 },
    { caption: 'Can instance 3 in **another AZ** use it? No. A volume lives in exactly one Availability Zone and attaches only to instances there. If that AZ goes down, the volume is unavailable too.', duration: 12000 },
    { caption: 'To move the data, take a **snapshot**: a point-in-time backup AWS stores across the region. Create a new volume from it in AZ b and attach that. Snapshots are also your protection against losing an AZ.', duration: 13000 },
    { caption: 'The interview answer: an EBS volume is a network-attached virtual disk whose data outlives the instance; it can be detached and reattached elsewhere. It is copied within one AZ and attaches only to instances in that AZ; snapshots move or back it up.', duration: 14000 },
  ],
  Scene,
});
