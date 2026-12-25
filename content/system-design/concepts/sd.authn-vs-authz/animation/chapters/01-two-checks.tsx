'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   alice (the user) ink · gate 1 authentication info · gate 2 authorization warning
 *   request in flight accent · allowed success · denied danger
 */

const Y = 330; // the row the gates sit on
const LANE = 248; // requests travel above the gates
const USER_X = 120;
const G1 = 400;
const G2 = 650;
const DATA_X = 880;

const POSTS = [
  ['7', 'alice'],
  ['9', 'bob'],
];

const CHECK = `def delete_post(user, post_id):
    post = db.get_post(post_id)
    if post.owner != user.id:  # authorization
        return 403             # known, not allowed
    db.delete(post_id)
    return 200`;

/** One request: user -> gate 1, then (if it passes) gate 1 -> gate 2, then gate 2 -> data. */
function Request({ k, label, reach }: { k: string; label: string; reach: 1 | 2 | 3 }) {
  return (
    <>
      <Travel key={`${k}-a`} path={[[USER_X + 40, LANE], [G1, LANE]]} label={label} size="xs" tone="accent" absorb delay={0.4} duration={1.2} />
      {reach >= 2 && <Travel key={`${k}-b`} path={[[G1, LANE], [G2, LANE]]} label={label} size="xs" tone="accent" absorb delay={2.2} duration={1.1} />}
      {reach >= 3 && <Travel key={`${k}-c`} path={[[G2, LANE], [DATA_X, LANE], [DATA_X, Y - 60]]} label={label} size="xs" tone="accent" absorb delay={4} duration={1.1} />}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 4;
  const known = s >= 1;

  return (
    <>
      <SceneTitle sub="who are you? then: may you do this?">Authentication vs authorization</SceneTitle>

      {/* actors */}
      <NetNode kind="user" x={USER_X} y={Y} size={100} label="alice" tone="ink" show={diagram} />
      <Box x={G1} y={Y} w={200} h={110} label="authentication" sub="who are you?" tag="gate 1" labelSize="sm" tone="info" fill="soft" glow={s === 1} glowTone="info" show={diagram} />
      <Box x={G2} y={Y} w={200} h={110} label="authorization" sub="may you do this?" tag="gate 2" labelSize="sm" tone="warning" fill="soft" glow={s === 3 || s === 4} glowTone="warning" show={diagram} />
      <NetNode kind="db" x={DATA_X} y={Y} size={100} label="posts" tone="ink" show={diagram} />

      {/* step 1: login gives an identity */}
      {s === 1 && <Travel key="login" path={[[USER_X + 40, LANE], [G1, LANE]]} label="alice + password" size="xs" tone="accent" absorb delay={0.4} duration={1.4} />}
      <Box x={G1} y={460} w={220} h={52} label="identity: alice" labelSize="sm" mono tone="info" fill="none" show={diagram && known && s !== 2} delay={s === 1 ? 2 : 0} />

      {/* step 2: no proof -> stopped at gate 1 */}
      {s === 2 && <Request k="anon" label="DELETE /posts/7, no token" reach={1} />}
      <Label x={G1} y={540} size="sm" tone="danger" weight={650} show={s === 2} delay={1.8}>
        401: who are you?
      </Label>

      {/* the rules gate 2 reads */}
      <Table x={G2 - 150} y={500} columns={['post', 'owner']} colW={[120, 180]} rowH={48} rows={POSTS} highlightRows={s === 3 ? { 0: 'success' } : s === 4 ? { 1: 'danger' } : {}} show={diagram && s >= 3} delay={s === 3 ? 2.2 : 0} />

      {/* step 3: own post -> allowed */}
      {s === 3 && <Request k="own" label="DELETE /posts/7" reach={3} />}
      <Label x={DATA_X} y={460} size="sm" tone="success" weight={650} show={s === 3} delay={5}>
        200 OK, deleted
      </Label>

      {/* step 4: Bob's post -> forbidden */}
      {s === 4 && <Request k="bobs" label="DELETE /posts/9" reach={2} />}
      <Label x={G2} y={420} size="sm" tone="danger" weight={650} show={s === 4} delay={3.4}>
        403: not your post
      </Label>

      {/* step 5: the check lives on the server */}
      <CodeBlock x={60} y={170} w={880} code={CHECK} highlight={[3, 4]} highlightTone="warning" focus show={s === 5} />
      <Label x={500} y={510} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.8}>
        Hiding the delete button is not a check: anyone can send the request directly.
      </Label>

      {/* step 6: the summary */}
      <Table
        x={60}
        y={180}
        columns={['', 'question', 'proof or rule', 'fails with']}
        colW={[220, 260, 240, 160]}
        rowH={70}
        rows={[
          ['authentication', 'who are you?', 'password, token', '401'],
          ['authorization', 'may you do this?', 'owner, role', '403'],
        ]}
        highlightRows={{ 0: 'info', 1: 'warning' }}
        show={s === 6}
      />
      <Label x={500} y={470} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.6}>
        Hotel: the front desk checks your ID; your key card opens only your room.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two checks',
  steps: [
    {
      caption: 'Alice uses a blog app. Between her and the stored posts stand two separate checks: **authentication**, "who are you?", and **authorization**, "may you do this?".',
      duration: 9000,
    },
    {
      caption: 'Authentication first. Alice logs in with her username and password. The server checks them and now knows one thing: this caller is **alice**. Later requests carry a token or cookie as proof, so she does not resend her password.',
      duration: 11000,
    },
    {
      caption: 'A request with no proof at all is stopped at gate 1. The server answers **401 Unauthorized**, which really means "I don\'t know who you are; log in first".',
      duration: 9500,
    },
    {
      caption: 'Alice deletes her own post 7. Gate 1 confirms it is alice. Gate 2 looks up the rules: post 7 belongs to alice, so the action is allowed and the post is deleted.',
      duration: 11000,
    },
    {
      caption: 'Now Alice tries to delete post 9, which belongs to Bob. Gate 1 passes, since she really is alice. Gate 2 denies it: **403 Forbidden**, "I know who you are, and the answer is no".',
      duration: 12000,
      checkpoint: {
        prompt: 'Alice is logged in and sends DELETE /posts/9, which is Bob\'s post. Which check stops her, and with which status?',
        options: ['Authentication, 401', 'Authorization, 403', 'Neither: she is logged in, so it is deleted'],
        answer: 1,
        explanation: 'Her identity is proven, so authentication passes. The permission check fails because post 9 is not hers, which is a 403.',
      },
    },
    {
      caption: 'The authorization check is code on the server, run for **every request and every item**. Hiding a button in the page protects nothing, because anyone can send the request by hand.',
      duration: 10500,
    },
    {
      caption: 'The interview answer: authentication proves who you are, authorization decides what you may do. Authentication comes first and failing it is a 401; a known user without permission gets a 403.',
      duration: 11000,
    },
  ],
  Scene,
});
