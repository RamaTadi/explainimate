'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   app info · KMS and the KMS (master) key accent · plain data key warning
 *   encrypted data key and encrypted file muted · plain file ink · refused / discarded danger
 * The file size is illustrative.
 */

const KMS: [number, number] = [810, 280];
const APP: [number, number] = [470, 280];
const FILE_START: [number, number] = [150, 280];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 4;
  const showKms = s <= 5;
  const fileEnc = s >= 2 && s !== 4;
  const packed = s >= 3 && s <= 4;
  const filePos: [number, number] = packed ? [230, 600] : FILE_START;
  const encKeyPos: [number, number] = packed ? [520, 600] : [720, 470];
  const plainKeyShown = (s >= 1 && s <= 2) || s === 4;

  return (
    <>
      <SceneTitle sub="a data key locks the data; the KMS key locks the data key">Envelope encryption</SceneTitle>

      {/* KMS */}
      <Box x={KMS[0]} y={KMS[1]} w={250} h={190} tone="accent" fill="soft" show={showKms} />
      <Label x={KMS[0]} y={KMS[1] - 65} size="sm" tone="accent" weight={650} show={showKms}>AWS KMS</Label>
      <Box x={KMS[0]} y={KMS[1] + 10} w={190} h={64} label="KMS key" sub="never leaves" tone="accent" glow={s === 5} show={showKms} />

      {/* app */}
      <NetNode kind="server" x={APP[0]} y={APP[1]} size={100} label="app" tone="info" show={diagram} />
      <Arrow from={[APP[0] + 55, APP[1]]} to={[KMS[0] - 130, KMS[1]]} tone="muted" show={diagram} />

      {/* the big file */}
      <Box
        x={filePos[0]}
        y={filePos[1]}
        w={200}
        h={90}
        label={fileEnc ? 'x9Kq…7fz' : 'video.mp4'}
        sub={fileEnc ? 'encrypted file' : '2 GB of data'}
        mono={fileEnc}
        tone={fileEnc ? 'muted' : 'ink'}
        show={diagram}
      />

      {/* step 0: shipping the whole file to KMS */}
      <Travel key={`big${s}`} path={[[FILE_START[0] + 100, FILE_START[1] - 70], [KMS[0] - 130, KMS[1] - 70]]} label="2 GB → KMS?" size="xs" tone="danger" until={0.8} show={s === 0} delay={0.3} duration={2.2} />
      <Label x={560} y={430} size="sm" tone="danger" wrap={520} show={s === 0} delay={2}>KMS encrypts only a few kilobytes per call, and the trip is slow</Label>

      {/* step 1: GenerateDataKey returns two copies */}
      <Travel key={`gdk${s}`} path={[[APP[0] + 55, APP[1] - 25], [KMS[0] - 130, KMS[1] - 25]]} label="GenerateDataKey" size="xs" tone="info" absorb show={s === 1} delay={0.2} duration={1.2} />
      <Box x={s === 4 ? 800 : APP[0]} y={470} w={190} h={60} label="data key" sub="plain" tone="warning" glow={s === 1} show={plainKeyShown} delay={s === 1 ? 1.6 : s === 4 ? 2.6 : 0} />
      <Box x={encKeyPos[0]} y={encKeyPos[1]} w={260} h={60} label="encrypted data key" labelSize="sm" sub="locked by KMS key" tone="muted" show={(s >= 1 && s <= 4)} delay={s === 1 ? 1.9 : 0} />
      <Arrow from={[KMS[0] - 20, KMS[1] + 100]} to={[740, 435]} tone="accent" dashed show={s === 1} delay={1.8} />
      <Arrow from={[KMS[0] - 120, KMS[1] + 60]} to={[APP[0] + 100, 450]} tone="accent" dashed show={s === 1} delay={1.5} />

      {/* step 2: encrypt locally */}
      <Arrow from={[APP[0] - 100, 470]} to={[FILE_START[0] + 30, FILE_START[1] + 50]} tone="warning" label="encrypt locally" show={s === 2} delay={0.3} />

      {/* step 3: discard the plain key, store the envelope */}
      <Box x={380} y={600} w={600} h={130} tone="ink" fill="none" dashed show={packed} delay={0.2} />
      <Label x={380} y={515} size="sm" tone="ink" show={packed} delay={0.4}>the envelope, stored together (e.g. in S3)</Label>
      <Label x={APP[0]} y={470} size="sm" tone="danger" show={s === 3} delay={0.2}>plain data key: forgotten</Label>

      {/* step 4: decrypt by sending only the small encrypted key */}
      <Travel key={`dec${s}`} path={[[encKeyPos[0] + 110, encKeyPos[1] - 30], [KMS[0] - 40, KMS[1] + 100]]} label="Decrypt(small key)" size="xs" tone="muted" absorb show={s === 4} delay={0.3} duration={1.6} />
      <Travel key={`back${s}`} path={[[KMS[0], KMS[1] + 95], [800, 440]]} label="plain data key" size="xs" tone="warning" absorb show={s === 4} delay={2} duration={1.2} />
      <Label x={380} y={695} size="xs" tone="success" show={s === 4} delay={3.2}>file decrypted locally</Label>

      {/* step 5: the key policy */}
      <Table
        x={50}
        y={470}
        colW={[100, 200, 180, 410]}
        columns={['effect', 'principal', 'action', 'meaning']}
        rows={[
          ['Allow', 'this account', 'kms:*', 'IAM policies may grant use'],
          ['Allow', 'role/orders', 'kms:Decrypt', 'named directly'],
        ]}
        rowH={56}
        label="key policy on orders-key"
        highlightRows={{ 0: 'accent' }}
        show={s === 5}
        stagger={0.3}
      />
      <NetNode kind="server" x={220} y={280} size={90} label="role/reports" sub="IAM policy only" tone="info" show={s === 5} />
      <Arrow from={[275, 280]} to={[KMS[0] - 130, KMS[1]]} tone="info" label="allowed: key policy trusts the account" labelSize="xs" show={s === 5} delay={0.6} />

      {/* step 6: why */}
      <Label x={500} y={240} size="md" tone="ink" show={s === 6}>Why everyone uses it</Label>
      {['large data never travels to KMS', 'one small KMS call per file', 'the KMS key never leaves KMS', 'one leaked data key exposes one file'].map((t, i) => (
        <Label key={t} x={500} y={320 + i * 70} size="sm" tone={i === 2 ? 'accent' : 'ink'} show={s === 6} delay={0.3 + i * 0.4}>{t}</Label>
      ))}

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Encrypt the data locally with a data key; store that data key encrypted under the KMS key, beside the data. The key policy gates every decrypt.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A key that locks the key',
  steps: [
    { caption: 'A 2 GB video must be encrypted with a KMS key. Sending it to KMS fails: KMS encrypts only a few kilobytes per call, and shipping gigabytes across the network and back would be slow anyway.', duration: 11500 },
    { caption: 'Instead the app calls `GenerateDataKey`. KMS makes a fresh **data key** and returns it twice: once in **plain** form, and once **encrypted** under the KMS key.', duration: 11500 },
    { caption: 'The app encrypts the big file **locally** with the plain data key. The data never leaves the machine.', duration: 9000 },
    { caption: 'Then it forgets the plain data key and stores the **encrypted data key next to the encrypted file**. That pair is the **envelope**: everything needed to decrypt, except permission.', duration: 12000 },
    {
      caption: 'To read the file, only the small encrypted data key goes to KMS `Decrypt`. The plain data key comes back, and the file is decrypted locally.',
      duration: 12500,
      checkpoint: {
        prompt: 'The app wants to read the envelope back. What does it send to KMS?',
        options: ['The whole encrypted file', 'Only the small encrypted data key', 'Nothing: KMS sends it the KMS key'],
        answer: 1,
        explanation: 'KMS unlocks the data key, the app decrypts the data itself. The KMS key never leaves KMS, and the big file never travels to it.',
      },
    },
    { caption: 'KMS only does that if the **key policy**, the resource policy on the key, allows it. An IAM policy alone is **not enough**: here `role/reports` works only because the key policy\'s first statement lets IAM policies in this account grant use.', duration: 14500 },
    { caption: 'So envelope encryption is the standard design: big data stays local, one small call per file, the KMS key never leaves, and a leaked data key exposes just one file. S3 and EBS do exactly this for you.', duration: 12500 },
    { caption: 'The interview answer: a data key encrypts the data locally; that data key, encrypted under the KMS key, is stored beside the data. The key policy must allow anyone who decrypts, directly or by trusting the account\'s IAM policies.', duration: 13500 },
  ],
  Scene,
});
