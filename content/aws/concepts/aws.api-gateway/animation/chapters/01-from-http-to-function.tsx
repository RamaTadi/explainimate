'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client ink · API Gateway accent · Lambda functions info
 *   requests in flight warning · responses success · rejections / limits danger
 */

const CLIENT: Point = [110, 300];
const GW: Point = [440, 300];
const FN_GET: Point = [840, 220];
const FN_POST: Point = [840, 400];
const GW_W = 380;
const GW_H = 300;

const EVENT = '{"routeKey": "GET /orders/{id}",\n "pathParameters": {"id": "42"},\n "headers": {...}, "body": null}';
const CODE = 'def handler(event, context):\n    order_id = event["pathParameters"]["id"]\n    return {"statusCode": 200,\n            "body": json.dumps({"id": order_id})}';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;
  const gw = s >= 1 && diagram;
  const inX = GW[0] - GW_W / 2;
  const outX = GW[0] + GW_W / 2;

  return (
    <>
      <SceneTitle sub="the managed HTTPS front door for functions">API Gateway</SceneTitle>

      <NetNode kind="client" x={CLIENT[0]} y={CLIENT[1]} size={80} label="browser" show={diagram} />
      <NetNode kind="function" x={FN_GET[0]} y={FN_GET[1]} size={80} label="getOrder" tone="info" glow={s === 4} show={diagram} />
      <NetNode kind="function" x={FN_POST[0]} y={FN_POST[1]} size={80} label="createOrder" tone="info" show={diagram} />
      <Label x={500} y={430} size="sm" tone="muted" wrap={520} show={s === 0} delay={0.6}>
        The browser speaks HTTP; the functions expect an event. Something must translate.
      </Label>

      {/* the gateway */}
      <Box x={GW[0]} y={GW[1]} w={GW_W} h={GW_H} tag="API Gateway" tone="accent" fill="soft" glow={s === 1} glowTone="accent" show={gw} />
      <Table
        x={GW[0] - 170}
        y={GW[1] - 125}
        columns={['route', '→']}
        colW={[250, 90]}
        rowH={46}
        rows={[
          ['GET /orders/{id}', 'get'],
          ['POST /orders', 'create'],
        ]}
        highlightRows={s === 2 || s === 4 ? { 0: 'accent' } : {}}
        show={gw}
      />
      <Box x={GW[0]} y={GW[1] + 90} w={250} h={56} label="auth · rate limit" labelSize="sm" tone={s === 3 ? 'success' : 'muted'} fill="surface" show={gw} />
      <Arrow from={[outX + 4, GW[1] - 60]} to={[FN_GET[0] - 46, FN_GET[1]]} tone={s === 4 ? 'accent' : 'faint'} show={gw} />
      <Arrow from={[outX + 4, GW[1] + 40]} to={[FN_POST[0] - 46, FN_POST[1]]} tone="faint" show={gw} />

      {/* step 1: request arrives */}
      {s === 1 && <Travel key="req" path={[[CLIENT[0] + 44, CLIENT[1]], [inX - 4, CLIENT[1]]]} label="GET /orders/42" size="xs" duration={1.3} delay={0.4} absorb />}
      <Label x={GW[0]} y={GW[1] + 190} size="xs" tone="muted" mono show={s === 1} delay={1.2}>
        https://api.example.com
      </Label>
      <Label x={GW[0]} y={GW[1] + 190} size="xs" tone="accent" show={s === 2} delay={0.4}>
        method + path match: id = 42
      </Label>
      <Label x={GW[0]} y={GW[1] + 190} size="xs" tone="success" show={s === 3} delay={0.4}>
        caller allowed, under its limit
      </Label>

      {/* step 4: the event */}
      {s === 4 && <Travel key="ev" path={[[outX + 4, GW[1] - 60], [FN_GET[0] - 46, FN_GET[1]]]} label="event" size="xs" duration={1.1} delay={0.3} absorb />}
      <CodeBlock x={60} y={500} w={880} lineH={36} lang="json" code={EVENT} lineNumbers={false} title="the event (abridged)" show={s === 4} delay={1.2} />

      {/* step 5: response */}
      <CodeBlock x={60} y={500} w={880} lineH={36} code={CODE} highlight={[3, 4]} show={s === 5} />
      {s === 5 && <Travel key="res1" path={[[FN_GET[0] - 46, FN_GET[1]], [outX + 4, GW[1] - 60]]} label="statusCode 200" size="xs" tone="success" duration={1} delay={0.6} absorb />}
      {s === 5 && <Travel key="res2" path={[[inX - 4, CLIENT[1] + 30], [CLIENT[0] + 44, CLIENT[1] + 30]]} label="HTTP 200" size="xs" tone="success" duration={1.1} delay={1.9} />}

      {/* step 6: the timeout */}
      {s === 6 && <Travel key="slow" path={[[outX + 4, GW[1] + 40], [FN_POST[0] - 46, FN_POST[1]]]} label="big import" size="xs" duration={1} delay={0.2} absorb />}
      {s === 6 && <Travel key="504" path={[[inX - 4, CLIENT[1] + 30], [CLIENT[0] + 44, CLIENT[1] + 30]]} label="timeout" size="xs" tone="danger" duration={1} delay={2.4} />}
      <Label x={500} y={560} size="sm" tone="danger" wrap={820} show={s === 6} delay={1}>
        The gateway waits synchronously, about 29 seconds by default. Long jobs: reply "accepted" and finish in the background.
      </Label>

      <Table
        x={60}
        y={190}
        columns={['', 'HTTP API', 'REST API']}
        colW={[220, 330, 330]}
        rowH={62}
        rows={[
          ['price, speed', 'cheaper, faster', 'higher'],
          ['sign-in checks', 'JWT, IAM, Lambda', 'Cognito, IAM, Lambda'],
          ['extras', 'few', 'API keys, caching'],
          ['', '', 'validation'],
        ]}
        highlightCols={{ 1: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={s === 7} delay={0.6}>
        Pick HTTP API unless you need one of the REST API extras.
      </Label>

      <Label x={500} y={390} size="md" wrap={860} show={s === 8} delay={0.2}>
        API Gateway turns HTTP into function calls: route by method and path, check, call the integration, return its result as the response.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From HTTP request to function',
  steps: [
    { caption: 'A browser speaks HTTP. Your Lambda functions take an **event** and return a value. Something has to stand in between.', duration: 8000 },
    { caption: '**API Gateway** is that front door: a managed service with a public HTTPS address. AWS runs and scales it; you only configure it. A request `GET /orders/42` arrives.', duration: 11000 },
    { caption: 'The gateway matches the **method and path** against its **routes**. `GET /orders/{id}` matches, and `{id}` captures `42`.', duration: 9000 },
    { caption: 'Before any code runs, the gateway applies its checks: is this caller **allowed**, and are they under their **rate limit**? Failures are rejected right here.', duration: 9500 },
    { caption: 'The route\'s **integration** is the `getOrder` function. With a proxy integration, the whole request (path parameters, headers, body) becomes the `event` dict.', duration: 11000 },
    {
      caption: 'The function returns a dict with `statusCode` and `body`. The gateway turns it into a real HTTP response: `200` with that JSON body.',
      duration: 10000,
      checkpoint: {
        prompt: 'getOrder returns {"statusCode": 200, "body": "{\\"id\\": \\"42\\"}"}. What does the browser receive?',
        options: ['The Python dict itself', 'An HTTP 200 response whose body is that JSON', 'Nothing until it polls'],
        answer: 1,
        explanation: 'With a proxy integration, API Gateway maps statusCode, headers and body onto the HTTP response.',
      },
    },
    { caption: 'The gateway waits for the function **synchronously**, and by default gives up after about 29 seconds. Long work should be accepted quickly and finished in the background.', duration: 10500 },
    { caption: 'Two kinds: an **HTTP API** is simpler, cheaper and faster; a **REST API** adds API keys with usage plans, caching and request validation. Default to HTTP API.', duration: 10500 },
    { caption: 'The interview answer: API Gateway is the managed HTTPS front door. It routes by method and path, applies auth and throttling, calls the integration and returns its result.', duration: 9500 },
  ],
  Scene,
});
