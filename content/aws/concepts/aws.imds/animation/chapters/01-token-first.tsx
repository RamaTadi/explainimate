'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   instance lane ink · web app ink · metadata service accent · attacker danger
 *   requests and credentials in flight warning · session token success · rejected request danger
 * Steps: 0 the metadata service · 1 IMDSv1 plain GET · 2 SSRF set-up · 3 checkpoint · 4 keys leak
 *        5 IMDSv2 token handshake · 6 forged request rejected · 7 summary
 */

const V1 = `GET http://169.254.169.254/latest/meta-data/
    iam/security-credentials/app-role
-> AccessKeyId, SecretAccessKey, Token`;
const V2 = `PUT /latest/api/token
    X-aws-ec2-metadata-token-ttl-seconds: 21600
GET /latest/meta-data/iam/security-credentials/app-role
    X-aws-ec2-metadata-token: <token>`;

const ATT: [number, number] = [120, 330];
const APP: [number, number] = [420, 330];
const MD: [number, number] = [790, 330];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 6;
  const v2 = s >= 5;
  const attacker = s >= 2 && main;

  return (
    <>
      <SceneTitle sub="where the role's keys come from, and how to guard them">Instance metadata (IMDS)</SceneTitle>

      <Swimlane x={240} y={150} w={710} h={325} title="EC2 instance" tone="ink" show={main} />
      <Box x={APP[0]} y={APP[1]} w={220} h={100} label="web app" sub={attacker ? 'fetches image URLs' : 'uses the SDK'} tone="ink" show={main} />
      <Box x={MD[0]} y={MD[1]} w={260} h={100} label="metadata service" sub="169.254.169.254" tone="accent" fill="soft" glow={s === 0} show={main} />
      <Label x={MD[0]} y={MD[1] + 95} size="xs" tone="faint" show={main} wrap={300}>
        link-local: reachable only from this instance
      </Label>

      <NetNode kind="user" x={ATT[0]} y={ATT[1]} size={90} label="attacker" tone="danger" show={attacker} />

      {/* steps 0-1: the app's own request */}
      {(s === 0 || s === 1) && <Travel key={`g${s}`} path={[[APP[0] + 110, APP[1] - 25], [MD[0] - 130, MD[1] - 25]]} label="GET creds" size="xs" tone="warning" absorb duration={1.1} delay={0.4} />}
      {(s === 0 || s === 1) && <Travel key={`k${s}`} path={[[MD[0] - 130, MD[1] + 25], [APP[0] + 110, APP[1] + 25]]} label="temp keys" size="xs" tone="warning" absorb duration={1.1} delay={1.7} />}
      <Label x={605} y={215} size="xs" tone="muted" show={s === 1} delay={0.2}>
        IMDSv1: no questions asked
      </Label>

      {/* SSRF */}
      {(s === 2 || s === 3) && <Travel key={`a${s}`} path={[[ATT[0] + 50, ATT[1]], [APP[0] - 110, APP[1]]]} label="url=169.254…" size="xs" tone="danger" absorb duration={1.2} delay={0.4} />}
      <Label x={ATT[0] + 30} y={440} size="xs" tone="danger" wrap={230} show={s === 2} delay={1.4}>
        &quot;load the image at this URL&quot;
      </Label>
      {s === 4 && <Travel key="s1" path={[[APP[0] + 110, APP[1] - 25], [MD[0] - 130, MD[1] - 25]]} label="GET (forged)" size="xs" tone="warning" absorb duration={1} delay={0.2} />}
      {s === 4 && <Travel key="s2" path={[[MD[0] - 130, MD[1] + 25], [APP[0] + 110, APP[1] + 25]]} label="keys" size="xs" tone="warning" absorb duration={1} delay={1.3} />}
      {s === 4 && <Travel key="s3" path={[[APP[0] - 110, APP[1] + 30], [ATT[0] + 50, ATT[1] + 30]]} label="keys" size="xs" tone="danger" glow absorb duration={1} delay={2.4} />}
      <Box x={ATT[0]} y={220} w={150} h={50} label="role keys" labelSize="sm" tone="danger" fill="soft" glow glowTone="danger" show={s === 4} delay={3.3} />
      <Label x={ATT[0] + 20} y={450} size="xs" tone="danger" wrap={220} show={s === 4} delay={3.3}>
        usable from anywhere until they expire
      </Label>

      {/* IMDSv2 handshake */}
      {s === 5 && <Travel key="p" path={[[APP[0] + 110, APP[1] - 25], [MD[0] - 130, MD[1] - 25]]} label="PUT token" size="xs" tone="warning" absorb duration={1} delay={0.3} />}
      {s === 5 && <Travel key="t" path={[[MD[0] - 130, MD[1] + 25], [APP[0] + 110, APP[1] + 25]]} label="token" size="xs" tone="success" absorb duration={1} delay={1.4} />}
      {s === 5 && <Travel key="g2" path={[[APP[0] + 110, APP[1] - 25], [MD[0] - 130, MD[1] - 25]]} label="GET + token" size="xs" tone="warning" absorb duration={1} delay={2.5} />}
      {s === 5 && <Travel key="k2" path={[[MD[0] - 130, MD[1] + 25], [APP[0] + 110, APP[1] + 25]]} label="temp keys" size="xs" tone="warning" absorb duration={1} delay={3.6} />}

      {s === 6 && <Travel key="a6" path={[[ATT[0] + 50, ATT[1]], [APP[0] - 110, APP[1]]]} label="url=169.254…" size="xs" tone="danger" absorb duration={1} delay={0.2} />}
      {s === 6 && <Travel key="f6" path={[[APP[0] + 110, APP[1] - 25], [MD[0] - 130, MD[1] - 25]]} until={0.55} label="GET, no token" size="xs" tone="danger" duration={1} delay={1.3} />}
      <Label x={MD[0]} y={220} size="sm" tone="danger" show={s === 6} delay={2.4}>
        rejected: no token
      </Label>

      <CodeBlock key={v2 ? 'v2' : 'v1'} x={60} y={500} w={880} lang="text" lineNumbers={false} title={v2 ? 'IMDSv2: token first' : 'IMDSv1: one plain GET'} code={v2 ? V2 : V1} highlight={s === 5 ? [1, 2] : s === 6 ? [4] : []} show={main && s !== 2 && s !== 3 && s !== 4} />
      <Label x={500} y={600} size="sm" wrap={820} tone="danger" show={s === 2 || s === 3} delay={0.6}>
        SSRF (server-side request forgery): tricking a server into making a request the attacker chooses
      </Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        IMDSv1 answers a plain GET, so an SSRF bug can leak the role&apos;s keys. IMDSv2 needs a PUT for a session token sent as a header, which a forged GET cannot do. Enforce it: require tokens.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Ask for a token first',
  steps: [
    { caption: 'Every EC2 instance can ask about itself at `169.254.169.254`: the **instance metadata service**. It is **link-local**, reachable only from the instance. Among other facts, it hands out the role\'s **temporary credentials**.', duration: 13000 },
    { caption: 'With **IMDSv1**, one plain GET request returns the keys, with no other check. Anything on the instance that can make an HTTP request can read them.', duration: 10500 },
    { caption: 'The app has a feature: "load an image from this URL". An attacker submits the metadata address instead. This is **SSRF**, server-side request forgery: tricking a server into making a request the attacker chooses.', duration: 13500 },
    {
      caption: 'The server fetches the URL from inside the instance.',
      duration: 6500,
      checkpoint: {
        prompt: 'With IMDSv1, what does the attacker get back?',
        options: ['An error: the address is link-local', 'The role\'s temporary credentials', 'Only the image'],
        answer: 1,
        explanation: 'The request comes from inside the instance, so the link-local address works, and IMDSv1 answers a plain GET with the keys.',
      },
    },
    { caption: 'The request comes from inside, so the address works and IMDSv1 answers. The app passes the response back: the attacker now holds the role\'s keys and can use them from anywhere until they expire.', duration: 13000 },
    { caption: '**IMDSv2** adds a session step. First a **PUT** to `/latest/api/token` with a header asking for a token lifetime returns a **session token**. Every metadata request must then carry that token in a header.', duration: 14000 },
    { caption: 'Replay the attack. A typical SSRF bug only lets the attacker choose the URL of a simple GET: no PUT, no custom headers, so no token. The forged request is **rejected**. It only protects you if IMDSv1 is switched off, so instances must **require tokens**.', duration: 15000 },
    { caption: 'The interview answer: the metadata service at 169.254.169.254 gives an instance its role credentials. IMDSv1 answers a plain GET, so an SSRF bug can leak them. IMDSv2 requires a PUT for a session token sent as a header, which forged requests can\'t do; enforce it by requiring tokens.', duration: 15000 },
  ],
  Scene,
});
