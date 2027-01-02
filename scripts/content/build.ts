/**
 * Content registry generator + validator.
 *
 *   npm run content:build   validate, then write generated registry files
 *   npm run lint:content    validate only (no writes) — exits 1 on any violation
 *
 * Checks: zod schemas, unique permanent IDs (ID ledger), ID prefixes, status rules,
 * prerequisites/related/replacedBy exist, required files exist, lesson + chapters
 * load and export valid definitions, every step of every scene renders, no
 * hardcoded colors in animation code.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Marked } from 'marked';
import { motionValue } from 'motion/react';
import { CONTENT, ROOT, findColorLiterals, listDirs, listFiles, readJson, rel } from './lib';
import {
  conceptItemSchema,
  domainSchema,
  questionItemSchema,
  recallSchema,
  thinkingItemSchema,
  type ChapterMeta,
  type ClientManifest,
  type Domain,
  type ItemBody,
  type Manifest,
  type ManifestDomain,
  type ManifestItem,
  type Section,
} from '../../src/content/schema';
import { highlightToHtml } from '../../src/lib/highlight';
import { stepDuration, type ChapterDef, type LessonDef } from '../../src/lesson/types';
import { ClockProvider } from '../../src/lesson/clock';
import { Stage } from '../../src/lesson/primitives/base';

const CHECK = process.argv.includes('--check');
const SKIP_RENDER = process.argv.includes('--no-render') || process.env.CONTENT_SKIP_RENDER === '1';
const errors: string[] = [];
const warnings: string[] = [];
const err = (where: string, msg: string) => errors.push(`${where}: ${msg}`);
const warn = (where: string, msg: string) => warnings.push(`${where}: ${msg}`);

const md = new Marked({
  gfm: true,
  renderer: {
    code({ text, lang }) {
      return `<pre class="codepre"><code>${highlightToHtml(text, lang ?? undefined)}</code></pre>`;
    },
  },
});
const renderMd = (s: string) => md.parse(s, { async: false });
const renderInline = (s: string) => md.parseInline(s, { async: false });

function zodIssues(where: string, e: { issues: { path: PropertyKey[]; message: string }[] }) {
  for (const i of e.issues) err(where, `${i.path.join('.') || '(root)'} — ${i.message}`);
}

interface Pending {
  item: ManifestItem;
  body: ItemBody;
  dir?: string;
  animationIndex?: string;
}

async function validateLesson(itemId: string, dir: string): Promise<{ chapters: ChapterMeta[]; total: number } | null> {
  const animDir = join(dir, 'animation');
  const indexFile = join(animDir, 'index.tsx');
  const where = rel(indexFile);
  if (!existsSync(indexFile)) {
    err(rel(dir), 'missing animation/index.tsx');
    return null;
  }
  // color lint across all animation sources
  const sources = [indexFile, ...listFiles(join(animDir, 'chapters'), '.tsx').map((f) => join(animDir, 'chapters', f)), ...listFiles(animDir, '.tsx').filter((f) => f !== 'index.tsx').map((f) => join(animDir, f))];
  for (const f of sources) for (const h of findColorLiterals(readFileSync(f, 'utf8'))) err(`${rel(f)}:${h.line}`, `${h.why} \`${h.text}\` — use tokens (ink('accent'), var(--c-*)) only`);

  let lesson: LessonDef;
  try {
    const mod = (await import(pathToFileURL(indexFile).href)) as { default?: LessonDef };
    if (!mod.default) throw new Error('no default export (use `export default defineLesson({...})`)');
    lesson = mod.default;
  } catch (e) {
    err(where, `failed to load: ${(e as Error).message}`);
    return null;
  }
  if (lesson.id !== itemId) err(where, `lesson id "${lesson.id}" must equal item id "${itemId}"`);
  if (!lesson.chapters?.length) {
    err(where, 'lesson declares no chapters');
    return null;
  }
  const chapterFiles = listFiles(join(animDir, 'chapters'), '.tsx');
  if (chapterFiles.length !== lesson.chapters.length) err(where, `declares ${lesson.chapters.length} chapters but chapters/ has ${chapterFiles.length} files`);
  const metas: ChapterMeta[] = [];
  const slugs = new Set<string>();
  for (const [i, ref] of lesson.chapters.entries()) {
    const cw = `${where} chapter ${i + 1} (${ref.slug})`;
    if (slugs.has(ref.slug)) err(cw, 'duplicate chapter slug');
    slugs.add(ref.slug);
    const expected = `${String(i + 1).padStart(2, '0')}-${ref.slug}.tsx`;
    if (!chapterFiles.includes(expected)) err(cw, `expected file chapters/${expected}`);
    let ch: ChapterDef;
    try {
      const m = await ref.load();
      if (!m.default) throw new Error('chapter has no default export (use `export default defineChapter({...})`)');
      ch = m.default;
    } catch (e) {
      err(cw, `failed to load: ${(e as Error).message}`);
      continue;
    }
    if (ch.title !== ref.title) warn(cw, `title in index ("${ref.title}") differs from chapter file ("${ch.title}")`);
    if (!ch.steps?.length) err(cw, 'chapter has no steps');
    if (typeof ch.Scene !== 'function') err(cw, 'chapter has no Scene component');
    let checkpoints = 0;
    ch.steps.forEach((s, si) => {
      if (!s.caption?.trim()) err(`${cw} step ${si + 1}`, 'empty caption');
      if (s.checkpoint) {
        checkpoints++;
        if (si === 0) err(`${cw} step ${si + 1}`, 'a checkpoint cannot be on the first step (it reveals a step)');
        const c = s.checkpoint;
        if (c.options && (c.answer === undefined || c.answer < 0 || c.answer >= c.options.length)) err(`${cw} step ${si + 1}`, 'checkpoint answer index out of range');
      }
    });
    if (!SKIP_RENDER && typeof ch.Scene === 'function') {
      for (let si = 0; si < ch.steps.length; si++) {
        try {
          renderToStaticMarkup(
            createElement(ClockProvider, { value: { step: si, progress: motionValue(1), speed: 1, reduced: true } }, createElement(Stage, { w: ch.viewBox?.w, h: ch.viewBox?.h }, createElement(ch.Scene, { step: si }))),
          );
        } catch (e) {
          err(`${cw} step ${si + 1}`, `scene threw while rendering: ${(e as Error).message}`);
          break;
        }
      }
    }
    metas.push({ slug: ref.slug, title: ref.title, steps: ch.steps.length, checkpoints, durationMs: ch.steps.reduce((a, s) => a + stepDuration(s), 0) });
  }
  return { chapters: metas, total: metas.reduce((a, c) => a + c.durationMs, 0) };
}

function sectionFor(domain: Domain, kind: 'concept' | 'question'): Section {
  if (domain.id === 'dsa') return 'dsa';
  if (domain.section === 'thinking') return 'thinking';
  return kind;
}

async function main() {
  const t0 = Date.now();
  const domains: Domain[] = [];
  const pending: Pending[] = [];

  for (const d of listDirs(CONTENT)) {
    const df = join(CONTENT, d, 'domain.json');
    if (!existsSync(df)) {
      err(`content/${d}`, 'missing domain.json');
      continue;
    }
    const parsed = domainSchema.safeParse(readJson(df));
    if (!parsed.success) {
      zodIssues(rel(df), parsed.error);
      continue;
    }
    const domain = parsed.data;
    if (domain.id !== d) err(rel(df), `id "${domain.id}" must equal folder name "${d}"`);
    domains.push(domain);

    // Concepts (folder per item)
    const cdir = join(CONTENT, d, 'concepts');
    for (const id of listDirs(cdir)) {
      const dir = join(cdir, id);
      const where = rel(dir);
      for (const f of ['item.json', 'explanation.md', 'recall.json']) if (!existsSync(join(dir, f))) err(where, `missing ${f}`);
      if (!existsSync(join(dir, 'item.json'))) continue;
      const ip = conceptItemSchema.safeParse(readJson(join(dir, 'item.json')));
      if (!ip.success) {
        zodIssues(`${where}/item.json`, ip.error);
        continue;
      }
      const it = ip.data;
      if (it.id !== id) err(where, `item.json id "${it.id}" must equal folder name`);
      if (!it.id.startsWith(`${domain.idPrefix}.`)) err(where, `id must start with "${domain.idPrefix}."`);
      let recall: { id: string; prompt: string; answer: string }[] = [];
      if (existsSync(join(dir, 'recall.json'))) {
        const rp = recallSchema.safeParse(readJson(join(dir, 'recall.json')));
        if (rp.success) recall = rp.data.prompts;
        else zodIssues(`${where}/recall.json`, rp.error);
      }
      const explanation = existsSync(join(dir, 'explanation.md')) ? readFileSync(join(dir, 'explanation.md'), 'utf8') : '';
      if (explanation && explanation.trim().length < 80) warn(where, 'explanation.md is very short');
      const words = explanation.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length;
      if (words > 400) warn(where, `explanation.md is ${words} words of prose (target 150–400, max 400; see CONTENT_GUIDE "Writing the explanation for a new learner")`);
      pending.push({
        dir,
        item: {
          id: it.id,
          kind: 'concept',
          section: sectionFor(domain, 'concept'),
          domain: domain.id,
          title: it.title,
          status: it.status,
          replacedBy: it.replacedBy,
          contentVersion: it.contentVersion,
          difficulty: it.difficulty,
          tags: it.tags,
          prerequisites: it.prerequisites,
          summary: it.summary,
          order: 0,
          conceptKind: it.kind,
          estimatedAnimationMinutes: it.estimatedAnimationMinutes,
        },
        body: {
          kind: 'concept',
          id: it.id,
          title: it.title,
          summary: it.summary,
          explanationHtml: renderMd(explanation),
          recall: recall.map((r) => ({ ...r, promptHtml: renderInline(r.prompt), answerHtml: renderMd(r.answer) })),
        },
      });
    }

    // Questions (one JSON per item)
    const qdir = join(CONTENT, d, 'questions');
    for (const f of listFiles(qdir, '.json')) {
      const file = join(qdir, f);
      const where = rel(file);
      const raw = readJson(file);
      if (domain.section === 'thinking') {
        const p = thinkingItemSchema.safeParse(raw);
        if (!p.success) {
          zodIssues(where, p.error);
          continue;
        }
        const it = p.data;
        if (`${it.id}.json` !== f) err(where, `file name must be "${it.id}.json"`);
        if (!it.id.startsWith(`${domain.idPrefix}.`)) err(where, `id must start with "${domain.idPrefix}."`);
        pending.push({
          item: { id: it.id, kind: 'thinking', section: 'thinking', domain: domain.id, title: it.title, status: it.status, replacedBy: it.replacedBy, contentVersion: it.contentVersion, difficulty: it.difficulty, tags: it.tags, prerequisites: it.prerequisites, summary: it.prompt.replace(/\*\*/g, '').slice(0, 200), order: 0, thinkingType: it.type, relatedConcepts: it.relatedConcepts },
          body: { kind: 'thinking', id: it.id, title: it.title, type: it.type, promptHtml: renderInline(it.prompt), modelAnswerHtml: renderMd(it.modelAnswer), interviewerIsTesting: it.interviewerIsTesting, weakAnswers: it.weakAnswers, followUps: it.followUps, relatedConcepts: it.relatedConcepts },
        });
      } else {
        const p = questionItemSchema.safeParse(raw);
        if (!p.success) {
          zodIssues(where, p.error);
          continue;
        }
        const it = p.data;
        if (`${it.id}.json` !== f) err(where, `file name must be "${it.id}.json"`);
        if (!it.id.startsWith(`${domain.idPrefix}.`)) err(where, `id must start with "${domain.idPrefix}."`);
        pending.push({
          item: { id: it.id, kind: 'question', section: sectionFor(domain, 'question'), domain: domain.id, title: it.title, status: it.status, replacedBy: it.replacedBy, contentVersion: it.contentVersion, difficulty: it.difficulty, tags: it.tags, prerequisites: it.prerequisites, summary: it.prompt.replace(/\*\*/g, '').slice(0, 200), order: 0, relatedConcepts: it.relatedConcepts },
          body: { kind: 'question', id: it.id, title: it.title, promptHtml: renderInline(it.prompt), answerHtml: renderMd(it.answer), strongAnswerCovers: it.strongAnswerCovers.map((s) => s), commonWrongAnswers: it.commonWrongAnswers, followUps: it.followUps, relatedConcepts: it.relatedConcepts },
        });
      }
    }
    for (const stray of listFiles(join(CONTENT, d)).filter((f) => f !== 'domain.json')) warn(`content/${d}/${stray}`, 'unexpected file (ignored)');
  }

  // Unfinished scaffolds can never ship.
  const scanTodo = (dir: string) => {
    for (const f of [...listFiles(dir), ...listFiles(join(dir, 'animation')).map((x) => `animation/${x}`), ...listFiles(join(dir, 'animation', 'chapters')).map((x) => `animation/chapters/${x}`)]) {
      const src = readFileSync(join(dir, f), 'utf8');
      if (src.includes('TODO(author)')) err(`${rel(dir)}/${f}`, 'contains TODO(author) placeholders');
    }
  };
  for (const p of pending) if (p.dir) scanTodo(p.dir);

  // Unique IDs
  const byId = new Map<string, Pending>();
  for (const p of pending) {
    if (byId.has(p.item.id)) err(p.item.id, 'duplicate item id');
    byId.set(p.item.id, p);
  }
  const domainIds = new Set<string>();
  for (const d of domains) {
    if (domainIds.has(d.id)) err(d.id, 'duplicate domain id');
    domainIds.add(d.id);
  }
  const prefixes = new Map<string, string>();
  for (const d of domains) {
    const other = prefixes.get(d.idPrefix);
    if (other) err(`content/${d.id}/domain.json`, `idPrefix "${d.idPrefix}" already used by ${other}`);
    prefixes.set(d.idPrefix, d.id);
  }

  // References + status rules
  for (const p of pending) {
    const it = p.item;
    if (it.status === 'merged') {
      if (!it.replacedBy) err(it.id, 'status "merged" requires replacedBy');
      else if (!byId.has(it.replacedBy)) err(it.id, `replacedBy "${it.replacedBy}" does not exist`);
      else if (byId.get(it.replacedBy)!.item.status !== 'active') err(it.id, `replacedBy "${it.replacedBy}" must be active (no chains)`);
    } else if (it.replacedBy) {
      if (!byId.has(it.replacedBy)) err(it.id, `replacedBy "${it.replacedBy}" does not exist`);
    }
    for (const pre of it.prerequisites) {
      if (!byId.has(pre)) err(it.id, `prerequisite "${pre}" does not exist`);
      if (pre === it.id) err(it.id, 'item lists itself as a prerequisite');
    }
    for (const r of it.relatedConcepts ?? []) if (!byId.has(r)) err(it.id, `relatedConcepts "${r}" does not exist`);
  }
  // prerequisite cycles
  const depth = new Map<string, number>();
  const visiting = new Set<string>();
  const depthOf = (id: string): number => {
    if (depth.has(id)) return depth.get(id)!;
    if (visiting.has(id)) {
      err(id, 'prerequisite cycle');
      return 0;
    }
    visiting.add(id);
    const pre = byId.get(id)?.item.prerequisites ?? [];
    const dd = pre.length ? 1 + Math.max(...pre.map((x) => (byId.has(x) ? depthOf(x) : 0))) : 0;
    visiting.delete(id);
    depth.set(id, dd);
    return dd;
  };
  for (const id of byId.keys()) depthOf(id);

  // Lessons (concept folders)
  for (const p of pending) {
    if (p.item.kind !== 'concept' || !p.dir) continue;
    const res = await validateLesson(p.item.id, p.dir);
    if (res) {
      p.item.chapters = res.chapters;
      p.item.lessonDurationMs = res.total;
      if (p.body.kind === 'concept') p.body.chapters = res.chapters.map((c) => ({ slug: c.slug, title: c.title, durationMs: c.durationMs }));
      const est = p.item.estimatedAnimationMinutes ?? 0;
      const actual = res.total / 60000;
      if (est && (actual < est * 0.5 || actual > est * 2)) warn(p.item.id, `estimatedAnimationMinutes=${est} but narration runs ${actual.toFixed(1)} min at 1×`);
    }
  }

  // ID ledger: IDs are permanent. Removing a registered ID is an error.
  const ledgerFile = join(CONTENT, 'ids.json');
  const ledger: string[] = existsSync(ledgerFile) ? (readJson(ledgerFile) as { ids: string[] }).ids : [];
  const ledgerSet = new Set(ledger);
  for (const id of ledger) if (!byId.has(id)) err(id, 'registered in content/ids.json but missing from content/. IDs are permanent — restore it and mark it `deprecated` or `merged` instead of deleting.');
  const fresh = [...byId.keys()].filter((id) => !ledgerSet.has(id)).sort();
  if (fresh.length && CHECK) warn('content/ids.json', `${fresh.length} new id(s) not yet registered (run \`npm run content:build\`): ${fresh.join(', ')}`);

  // Ordering within domains: prerequisites first, then difficulty, then title.
  const items = pending.map((p) => p.item);
  for (const d of domains) {
    const ds = items.filter((i) => i.domain === d.id);
    const kindRank = { concept: 0, thinking: 1, question: 2 } as const;
    ds.sort((a, b) => kindRank[a.kind] - kindRank[b.kind] || (depth.get(a.id) ?? 0) - (depth.get(b.id) ?? 0) || a.difficulty - b.difficulty || a.title.localeCompare(b.title));
    ds.forEach((it, i) => (it.order = i));
  }
  domains.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
  items.sort((a, b) => (domains.findIndex((d) => d.id === a.domain) - domains.findIndex((d) => d.id === b.domain)) || a.order - b.order);

  // Report
  for (const w of warnings) console.warn(`  warn  ${w}`);
  if (errors.length) {
    for (const e of errors) console.error(`  ERROR ${e}`);
    console.error(`\n✗ Content validation failed: ${errors.length} error(s), ${warnings.length} warning(s).`);
    process.exit(1);
  }

  const mDomains: ManifestDomain[] = domains.map((d) => {
    const ds = items.filter((i) => i.domain === d.id);
    return { ...d, counts: { concepts: ds.filter((i) => i.kind === 'concept').length, questions: ds.filter((i) => i.kind !== 'concept').length, active: ds.filter((i) => i.status === 'active').length } };
  });
  const manifest: Manifest = { version: 1, generatedAt: new Date().toISOString(), domains: mDomains, items };
  const client: ClientManifest = {
    version: 1,
    generatedAt: manifest.generatedAt,
    domains: domains.map((d) => ({ id: d.id, title: d.title, section: d.section, order: d.order, icon: d.icon })),
    items: items.map((i) => ({ id: i.id, k: i.kind, s: i.section, d: i.domain, t: i.title, st: i.status, ...(i.replacedBy ? { r: i.replacedBy } : {}), v: i.contentVersion, o: i.order, ...(i.prerequisites.length ? { p: i.prerequisites } : {}), df: i.difficulty })),
  };

  const totalMin = items.reduce((a, i) => a + (i.lessonDurationMs ?? 0), 0) / 60000;
  const summary = `${domains.length} domains · ${items.filter((i) => i.kind === 'concept').length} concepts (${totalMin.toFixed(1)} lesson-min) · ${items.filter((i) => i.kind === 'question').length} questions · ${items.filter((i) => i.kind === 'thinking').length} thinking`;

  if (CHECK) {
    console.log(`✓ Content valid: ${summary}  [${Date.now() - t0}ms]`);
    return;
  }

  const gen = join(ROOT, 'src', 'generated');
  const pub = join(ROOT, 'public', 'content');
  rmSync(gen, { recursive: true, force: true });
  rmSync(pub, { recursive: true, force: true });
  mkdirSync(gen, { recursive: true });
  mkdirSync(join(pub, 'items'), { recursive: true });
  writeFileSync(join(gen, 'manifest.json'), JSON.stringify(manifest));
  writeFileSync(join(pub, 'manifest.json'), JSON.stringify(client));
  for (const p of pending) writeFileSync(join(pub, 'items', `${p.item.id}.json`), JSON.stringify(p.body));
  // Quiz bundles: one compact JSON per domain, fetched lazily by /quiz. Validated by scripts/quiz/validate.mjs.
  mkdirSync(join(pub, 'quiz'), { recursive: true });
  const activeConcepts = new Set(manifest.items.filter((i) => i.kind === 'concept' && i.status === 'active').map((i) => i.id));
  const quizCounts: Record<string, number> = {};
  for (const dom of listDirs(CONTENT)) {
    const qd = join(CONTENT, dom, 'quiz');
    const out: unknown[] = [];
    for (const f of listFiles(qd, '.json')) {
      const j = readJson(join(qd, f)) as { conceptId: string; questions: { id: string; kind: string; difficulty: number; stem: string; options: string[]; answer: number; explanation: string; wrongNotes: string[]; takeaway: string }[] };
      if (!activeConcepts.has(j.conceptId)) continue;
      for (const q of j.questions) out.push({ i: q.id, c: j.conceptId, dom, k: q.kind, d: q.difficulty, s: q.stem, o: q.options, a: q.answer, e: q.explanation, w: q.wrongNotes, t: q.takeaway });
    }
    if (out.length) {
      quizCounts[dom] = out.length;
      writeFileSync(join(pub, 'quiz', `${dom}.json`), JSON.stringify(out));
    }
  }
  writeFileSync(join(pub, 'quiz', 'index.json'), JSON.stringify(quizCounts));
  const lessonIds = pending.filter((p) => p.item.kind === 'concept').map((p) => ({ id: p.item.id, path: rel(join(p.dir!, 'animation', 'index')).replace(/^content\//, '') }));
  writeFileSync(
    join(gen, 'lessons.ts'),
    `// GENERATED by scripts/content/build.ts — do not edit.\n// One lazy import per lesson: each lesson (and each chapter inside it) is its own chunk.\nimport type { LessonDef } from '@/lesson/types';\n\nexport const lessonLoaders: Record<string, () => Promise<{ default: LessonDef }>> = {\n${lessonIds.map((l) => `  ${JSON.stringify(l.id)}: () => import(${JSON.stringify(`@content/${l.path}`)}),`).join('\n')}\n};\n`,
  );
  if (fresh.length) {
    writeFileSync(ledgerFile, JSON.stringify({ $comment: 'Every item ID ever published. IDs are permanent: never remove entries. Maintained by npm run content:build.', ids: [...ledger, ...fresh].sort() }, null, 2) + '\n');
    console.log(`  registered ${fresh.length} new id(s) in content/ids.json`);
  }
  console.log(`✓ Content built: ${summary}  [${Date.now() - t0}ms]`);
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
