'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users service info · orders service accent · databases success
 *   queries, API calls and events in flight warning · a broken query danger
 */

const USERS: Point = [230, 250];
const ORDERS: Point = [770, 250];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const shared = s <= 2;
  const own = s >= 3 && diagram;
  const renamed = s >= 2;
  const copy = s === 5;

  return (
    <>
      <SceneTitle sub="only the owner touches its tables">Database per service</SceneTitle>

      <NetNode kind="server" x={USERS[0]} y={USERS[1]} size={84} label="users service" tone="info" glow={s === 4} show={diagram} />
      <NetNode kind="server" x={ORDERS[0]} y={ORDERS[1]} size={84} label="orders service" tone={s === 2 ? 'danger' : 'accent'} glow={s === 2} show={diagram} />

      {/* one shared database */}
      <Box x={500} y={570} w={920} h={240} tone="success" fill="soft" dashed tag="one shared database" show={shared} />
      {/* or one database each */}
      <Box x={250} y={570} w={440} h={240} tone="success" fill="soft" tag="users database" show={own} />
      <Box x={770} y={570} w={420} h={240} tone="success" fill="soft" tag="orders database" show={own} delay={0.2} />

      <Table x={60} y={520} columns={['id', renamed ? 'email_address' : 'email']} colW={[80, 300]} rowH={50} rows={[['7', 'ana@example.com']]} highlightCols={s === 2 ? { 1: 'danger' } : {}} label="users" show={diagram} />
      <Table x={590} y={520} columns={copy ? ['id', 'user_id', 'user_email'] : ['id', 'user_id', 'total']} colW={[70, 130, 160]} rowH={50} rows={[copy ? ['42', '7', 'ana@…'] : ['42', '7', '30.00']]} highlightCols={copy ? { 2: 'warning' } : {}} label="orders" show={diagram} />

      {/* each service to its tables */}
      <Arrow from={[USERS[0], USERS[1] + 46]} to={[USERS[0], 440]} tone="faint" show={diagram} />
      <Arrow from={[ORDERS[0], ORDERS[1] + 46]} to={[ORDERS[0], 440]} tone="faint" show={diagram} />
      {/* the hidden coupling: orders reads the users table */}
      <Arrow from={[ORDERS[0] - 40, ORDERS[1] + 40]} to={[300, 492]} tone={s === 2 ? 'danger' : 'accent'} dashed={s === 2} show={s >= 1 && shared} />
      {s === 1 && <Travel key="sql" path={[[ORDERS[0] - 40, ORDERS[1] + 40], [300, 492]]} label="SELECT email FROM users" size="xs" duration={1.6} delay={0.5} absorb />}
      <Label x={500} y={350} size="xs" tone="accent" show={s === 1} delay={2.2}>
        orders reads another team&apos;s table directly
      </Label>
      <Label x={USERS[0] + 20} y={360} anchor="start" size="xs" tone="info" show={s === 2} delay={0.2}>
        renames email
      </Label>
      <Label x={ORDERS[0] - 20} y={360} anchor="end" size="xs" tone="danger" show={s === 2} delay={1.2}>
        ERROR: column email does not exist
      </Label>

      {/* step 3: separate databases, an API between services */}
      <Arrow from={[USERS[0] + 50, USERS[1]]} to={[ORDERS[0] - 50, ORDERS[1]]} tone="faint" head="both" show={own} label="API only" labelSize="xs" />
      <Label x={500} y={360} size="xs" tone="success" show={s === 3} delay={0.6}>
        no arrow crosses into another service&apos;s database
      </Label>

      {/* step 4: ask the owner */}
      {s === 4 && <Travel key="get" path={[[ORDERS[0] - 50, ORDERS[1]], [USERS[0] + 50, USERS[1]]]} label="GET /users/7" size="xs" duration={1.4} delay={0.3} absorb />}
      {s === 4 && <Travel key="json" path={[[USERS[0] + 50, USERS[1]], [ORDERS[0] - 50, ORDERS[1]]]} label='{"email": …}' size="xs" tone="info" duration={1.4} delay={2} glow absorb />}
      <Label x={USERS[0] + 20} y={360} anchor="start" size="xs" tone="info" show={s === 4} delay={1.6}>
        reads its own column
      </Label>

      {/* step 5: a local copy kept up to date by events */}
      {s === 5 && <Travel key="evt" path={[[USERS[0] + 50, USERS[1]], [ORDERS[0] - 50, ORDERS[1]]]} label="user-updated" size="xs" duration={1.6} delay={0.3} absorb />}
      <Label x={ORDERS[0] - 20} y={360} anchor="end" size="xs" tone="warning" show={s === 5} delay={1.8}>
        keeps its own copy: fast, maybe stale
      </Label>

      <Table
        x={60}
        y={190}
        columns={['you lose', 'so you use']}
        colW={[420, 460]}
        rowH={62}
        rows={[
          ['joins across services', 'API calls or local copies'],
          ['one transaction across', 'a saga: steps + undo steps'],
          ['one copy of each fact', 'events to keep copies in sync'],
        ]}
        highlightCols={{ 1: 'success' }}
        show={s === 6}
      />
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.6}>
        In return, each team can change its schema and deploy on its own.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        Each service owns its database; others reach that data only through its API or its events.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Own your data',
  steps: [
    { caption: 'Two microservices, users and orders, sharing **one database**. Each has its own table, but nothing stops either service from reading the other\'s.', duration: 9500 },
    { caption: 'Orders needs a customer\'s email, so it queries the `users` table directly. It works, but the users table\'s layout has quietly become a contract between two teams.', duration: 11000 },
    { caption: 'The users team renames `email` to `email_address` and updates their own code. The orders query now fails. With a shared database, **schema changes break other services** and teams can\'t deploy independently.', duration: 12000 },
    { caption: '**Database per service**: each service owns its own database, and only it touches its tables. Services talk to each other only through their APIs.', duration: 10000 },
    {
      caption: 'Orders asks the owner: `GET /users/7`. The users service reads its own column, whatever it is called today, and returns the email. The API is the contract.',
      duration: 11000,
      checkpoint: {
        prompt: 'Orders needs user 7\'s email, and the users data is in the users service\'s own database. How does orders get it?',
        options: ['Query the users database directly', 'Call the users service\'s API', 'Copy the users table once at startup'],
        answer: 1,
        explanation: 'Only the owner touches its tables. Others ask through its API (or keep a copy updated by its events).',
      },
    },
    { caption: 'If orders needs emails constantly, it can keep its **own copy**, updated from `user-updated` events. Reads are fast and survive users being down, but the copy can be briefly out of date.', duration: 11500 },
    { caption: 'The costs: no joins across services, no single transaction across them (a **saga**, a chain of steps with undo steps, replaces it), and copies to keep in sync. In return, each team changes and deploys on its own.', duration: 12500 },
    { caption: 'The interview answer: microservices should not share a database. Each service owns its data, and others reach it only through its API or its events, trading joins and transactions for independence.', duration: 10500 },
  ],
  Scene,
});
