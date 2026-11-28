/**
 * Scaffold a new concept folder.
 *   npm run new:concept -- <domain> <id> "<Title>"
 * e.g. npm run new:concept -- python py.descriptors "Descriptors and attribute lookup"
 *
 * Creates content/<domain>/concepts/<id>/ with item.json, explanation.md, recall.json
 * and animation/{index.tsx, chapters/01-intro.tsx}. Files contain TODO(author)
 * markers which make `npm run lint:content` fail until they are replaced.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONTENT, readJson, rel } from './lib';
import { ITEM_ID_RE } from '../../src/content/schema';

const [domain, id, ...titleParts] = process.argv.slice(2);
const title = titleParts.join(' ').trim();
function die(msg: string): never {
  console.error(`✗ ${msg}\n  usage: npm run new:concept -- <domain> <id> "<Title>"`);
  process.exit(1);
}
if (!domain || !id || !title) die('missing arguments');
const domainFile = join(CONTENT, domain, 'domain.json');
if (!existsSync(domainFile)) die(`unknown domain "${domain}" (no ${rel(domainFile)})`);
const { idPrefix } = readJson(domainFile) as { idPrefix: string };
if (!ITEM_ID_RE.test(id)) die(`invalid id "${id}" — use lowercase kebab segments like ${idPrefix}.my-concept`);
if (!id.startsWith(`${idPrefix}.`)) die(`id must start with "${idPrefix}."`);
const ledger = join(CONTENT, 'ids.json');
if (existsSync(ledger) && (readJson(ledger) as { ids: string[] }).ids.includes(id)) die(`id "${id}" is already registered in content/ids.json — IDs are never reused`);
const dir = join(CONTENT, domain, 'concepts', id);
if (existsSync(dir)) die(`${rel(dir)} already exists`);

mkdirSync(join(dir, 'animation', 'chapters'), { recursive: true });
const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(dir, 'item.json'),
  JSON.stringify(
    {
      id,
      title,
      status: 'active',
      contentVersion: 1,
      difficulty: 2,
      tags: [],
      prerequisites: [],
      summary: 'TODO(author): one or two sentences that state the core idea precisely.',
      estimatedAnimationMinutes: 5,
      lastReviewedBy: `scaffold ${today}`,
    },
    null,
    2,
  ) + '\n',
);
writeFileSync(
  join(dir, 'explanation.md'),
  `TODO(author): A concise, technically exact explanation (150–400 words).\n\nState the idea, show the smallest code/data example, name the version/tool it applies to, and end with the one sentence a candidate should say in an interview.\n`,
);
writeFileSync(
  join(dir, 'recall.json'),
  JSON.stringify(
    {
      prompts: [
        { id: 'core', prompt: 'TODO(author): the central "explain it" prompt', answer: 'TODO(author)' },
        { id: 'predict', prompt: 'TODO(author): a "what does this print / what happens next" prompt', answer: 'TODO(author)' },
      ],
    },
    null,
    2,
  ) + '\n',
);
writeFileSync(
  join(dir, 'animation', 'index.tsx'),
  `import { defineLesson } from '@/lesson';

export default defineLesson({
  id: '${id}',
  title: ${JSON.stringify(title)},
  assumes: 'TODO(author): tool/version, e.g. CPython 3.12',
  chapters: [
    { slug: 'intro', title: 'TODO(author): chapter title', load: () => import('./chapters/01-intro') },
  ],
});
`,
);
writeFileSync(
  join(dir, 'animation', 'chapters', '01-intro.tsx'),
  `'use client';
import { defineChapter, SceneTitle, Box, Arrow, Label, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="TODO(author)">TODO(author)</SceneTitle>
      <Box x={330} y={380} w={220} h={110} label="cause" />
      <Arrow from={[440, 380]} to={[560, 380]} show={c.at(1)} trim={[0, 8]} />
      <Box x={670} y={380} w={220} h={110} label="effect" tone={c.at(1) ? 'accent' : 'ink'} glow={c.at(1)} show={c.at(1)} />
      <Label x={500} y={560} tone="muted" show={c.at(2)}>
        TODO(author): label what the learner is seeing
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'TODO(author): chapter title',
  steps: [
    { caption: 'TODO(author): narration for step 1.' },
    { caption: 'TODO(author): narration for step 2.' },
    { caption: 'TODO(author): narration for step 3.' },
  ],
  Scene,
});
`,
);
console.log(`✓ Created ${rel(dir)}
  Next: follow .claude/skills/concept-animation/SKILL.md, replace every TODO(author), then run
    npm run content:build   (registers the id, regenerates the registry)
    npm run lint:content`);
