'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   company identity provider info · IAM Identity Center accent · AWS accounts ink
 *   temporary role credentials success · leaver / blocked danger · Cognito warning
 *   many IAM users (the problem) faint
 */

const EMP: [number, number] = [110, 360];
const IDP: [number, number] = [330, 360];
const IC: [number, number] = [580, 360];
const ACC_X = 860;
const ACC_Y = [240, 360, 480];
const ACCOUNTS = ['dev', 'staging', 'prod'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const work = s <= 3;
  const leaver = s === 3;

  return (
    <>
      <SceneTitle sub="trust a login AWS does not own">Federation and SSO</SceneTitle>

      {/* the AWS accounts */}
      {ACCOUNTS.map((a, i) => (
        <Box key={a} x={ACC_X} y={ACC_Y[i]!} w={210} h={84} label={`${a} account`} labelSize="sm" tone="ink" fill="surface" glow={s === 2 && i === 0} glowTone="success" show={work} />
      ))}

      {/* step 0: the problem, an IAM user per person per account */}
      {s === 0 &&
        ACCOUNTS.map((a, i) =>
          [0, 1, 2, 3].map((j) => <NetNode key={`${a}-${j}`} kind="user" x={420 + j * 75} y={ACC_Y[i]!} size={52} tone="faint" delay={0.4 + (i * 4 + j) * 0.08} />),
        )}
      <Label x={330} y={620} size="sm" tone="muted" wrap={600} show={s === 0} delay={1.6}>
        A separate IAM user for every person in every account: many passwords, and a leaver must be deleted everywhere.
      </Label>

      {/* steps 1-3: employee, company IdP, Identity Center */}
      <NetNode kind="user" x={EMP[0]} y={EMP[1]} size={96} label="priya" sub="employee" tone={leaver ? 'danger' : 'ink'} show={work && s >= 1} />
      <Box x={IDP[0]} y={IDP[1]} w={190} h={100} label="company login" sub="identity provider" labelSize="sm" tone="info" fill="soft" show={work && s >= 1} glow={s === 1} glowTone="info" />
      <Box x={IC[0]} y={IC[1]} w={210} h={100} label="Identity Center" sub="SSO portal" labelSize="sm" tone="accent" fill="soft" show={work && s >= 1} delay={s === 1 ? 0.6 : 0} />
      <Arrow from={[IDP[0] + 95, IDP[1] + 70]} to={[IC[0] - 105, IC[1] + 70]} bend={0.3} tone="info" dashed label="trusted" show={s === 1} delay={1.2} />
      {ACCOUNTS.map((a, i) => (
        <Arrow key={`ic-${a}`} from={[IC[0] + 105, IC[1]]} to={[ACC_X - 100, ACC_Y[i]!]} tone="faint" show={work && s >= 1} delay={s === 1 ? 1.6 : 0} />
      ))}

      {/* step 2: sign in once, get a temporary role */}
      {s === 2 && <Travel key="login" path={[[EMP[0] + 50, EMP[1] - 30], [IDP[0] - 95, IDP[1] - 30]]} label="login + MFA" size="xs" tone="info" absorb delay={0.4} duration={1.1} />}
      {s === 2 && <Travel key="ok" path={[[IDP[0] + 95, IDP[1] - 30], [IC[0] - 105, IC[1] - 30]]} label="it's priya" size="xs" tone="info" absorb delay={1.7} duration={1} />}
      {s === 2 && <Travel key="role" path={[[IC[0] + 105, IC[1] - 20], [ACC_X - 100, ACC_Y[0]!]]} label="temp role: read-only" size="xs" tone="success" absorb delay={2.9} duration={1.3} />}
      <Label x={IC[0]} y={500} size="sm" tone="success" weight={650} wrap={300} show={s === 2} delay={4.3}>
        temporary keys for dev, no IAM user
      </Label>

      {/* step 3: the leaver */}
      {s === 3 && <Travel key="leaver" path={[[EMP[0] + 50, EMP[1] - 30], [IDP[0] - 95, IDP[1] - 30]]} label="login" size="xs" tone="danger" until={0.5} delay={0.4} duration={1.1} />}
      <Label x={IDP[0]} y={480} size="sm" tone="danger" weight={650} wrap={260} show={s === 3} delay={1.6}>
        disabled in directory
      </Label>
      <Label x={ACC_X} y={590} size="sm" tone="danger" weight={650} wrap={260} show={s === 3} delay={2.2}>
        no access to any account
      </Label>

      {/* step 4: Cognito for app customers */}
      <NetNode kind="client" x={120} y={360} size={96} label="shopper" sub="mobile app" show={s === 4} />
      <Box x={430} y={360} w={240} h={100} label="Cognito user pool" sub="sign-up, sign-in" labelSize="sm" tone="warning" fill="soft" show={s === 4} glow={s === 4} glowTone="warning" />
      <NetNode kind="server" x={800} y={360} size={96} label="app API" show={s === 4} />
      {s === 4 && <Travel key="cog-in" path={[[170, 330], [310, 330]]} label="sign in" size="xs" tone="warning" absorb delay={0.4} duration={1} />}
      {s === 4 && <Travel key="cog-tok" path={[[310, 400], [170, 400]]} label="token" size="xs" tone="success" absorb delay={1.6} duration={1} />}
      {s === 4 && <Travel key="cog-api" path={[[170, 470], [800, 470], [800, 415]]} label="request + token" size="xs" tone="success" absorb delay={2.8} duration={1.8} />}
      <Label x={500} y={590} size="sm" tone="muted" wrap={820} show={s === 4} delay={4.6}>
        Millions of customers, none of them IAM users.
      </Label>

      {/* step 5: summary */}
      <Table
        x={50}
        y={190}
        columns={['', 'who', 'credentials']}
        colW={[290, 290, 320]}
        rowH={70}
        rows={[
          ['Identity Center', 'employees', 'temporary roles'],
          ['Cognito', "your app's users", 'app tokens'],
          ['IAM users', 'a few programs', 'long-lived keys'],
        ]}
        highlightRows={{ 0: 'accent', 1: 'warning', 2: 'faint' }}
        show={s === 5}
      />
    </>
  );
}

export default defineChapter({
  title: 'Sign in somewhere else',
  steps: [
    {
      caption: 'A company has three AWS accounts and many engineers. Giving each person an **IAM user** (a permanent AWS login) in each account multiplies passwords and keys, and when someone leaves, every copy must be found and deleted.',
      duration: 12500,
    },
    {
      caption: '**Federation**: AWS stops keeping its own list of people. It **trusts** the company\'s **identity provider**, the system that already holds staff logins. **IAM Identity Center** connects that login to all the accounts.',
      duration: 12000,
    },
    {
      caption: 'Priya signs in once with her company login and MFA. This is **single sign-on**: one login, many systems. She picks the dev account and gets **temporary credentials** for a read-only role there. No IAM user exists for her.',
      duration: 13000,
    },
    {
      caption: 'Priya leaves the company. IT disables her in the company directory. Her next sign-in fails at the identity provider, so she can reach **no** AWS account, and nothing in AWS needed cleaning up.',
      duration: 12000,
      checkpoint: {
        prompt: 'Priya leaves and IT disables her in the company directory only. What happens to her AWS access?',
        options: ['It still works until someone deletes her IAM users', 'It stops in every account at once', 'Only the dev account is blocked'],
        answer: 1,
        explanation: 'With federation, AWS trusts the company login. No company login means no temporary role in any account.',
      },
    },
    {
      caption: 'Customers of your app are a different audience. **Amazon Cognito** gives the app ready-made sign-up and sign-in. A **user pool** stores the app\'s users and issues a **token** (a signed proof of who the user is) that the app\'s API checks.',
      duration: 13000,
    },
    {
      caption: 'The interview answer: federation trusts an existing login and hands out temporary roles. Employees use **IAM Identity Center** for single sign-on to many accounts; app customers use **Cognito**; IAM users are a last resort for a few programs.',
      duration: 12500,
    },
  ],
  Scene,
});
