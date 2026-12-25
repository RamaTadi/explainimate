#!/usr/bin/env node
// Validates content/<domain>/quiz/*.json. Usage: node scripts/quiz/validate.mjs [domain ...] [--coverage]
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CONTENT = join(ROOT, 'content');
const args = process.argv.slice(2);
const coverage = args.includes('--coverage');
const domains = args.filter((a) => !a.startsWith('--'));
const all = readdirSync(CONTENT, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(CONTENT, d.name, 'concepts'))).map((d) => d.name);
const targets = domains.length ? domains : all;
const KINDS = new Set(['recall', 'apply', 'predict', 'compare', 'debug']);
const BAD = /\b(all of the above|none of the above|both a and b|option [a-d]\b)/i;
let errors = 0, files = 0, qs = 0, missing = 0;
const err = (f, m) => { errors++; if (errors <= 60) console.error(`✗ ${f}: ${m}`); };

for (const d of targets) {
  const conceptIds = readdirSync(join(CONTENT, d, 'concepts'));
  const qdir = join(CONTENT, d, 'quiz');
  const have = existsSync(qdir) ? readdirSync(qdir).filter((f) => f.endsWith('.json')) : [];
  for (const f of have) {
    const rel = `${d}/quiz/${f}`;
    files++;
    let j;
    try { j = JSON.parse(readFileSync(join(qdir, f), 'utf8')); } catch (e) { err(rel, 'invalid JSON'); continue; }
    const cid = f.replace(/\.json$/, '');
    if (j.conceptId !== cid) err(rel, `conceptId must be ${cid}`);
    if (!conceptIds.includes(cid)) err(rel, 'no such concept folder');
    if (!Array.isArray(j.questions) || j.questions.length < 3 || j.questions.length > 4) { err(rel, 'needs 3 or 4 questions'); continue; }
    const seen = new Set(); const answers = new Set(); let nonRecall = 0;
    j.questions.forEach((q, i) => {
      qs++;
      const id = `${cid}.mcq${i + 1}`;
      if (q.id !== id) err(rel, `question ${i + 1} id must be ${id}`);
      if (!KINDS.has(q.kind)) err(rel, `${id}: bad kind`);
      if (q.kind !== 'recall') nonRecall++;
      if (![1, 2, 3].includes(q.difficulty)) err(rel, `${id}: difficulty 1-3`);
      if (typeof q.stem !== 'string' || q.stem.length < 15 || q.stem.length > 700) err(rel, `${id}: stem length`);
      if (!Array.isArray(q.options) || q.options.length !== 4 || q.options.some((o) => typeof o !== 'string' || !o.trim() || o.length > 260)) { err(rel, `${id}: need 4 non-empty options (<=260 chars)`); return; }
      if (new Set(q.options.map((o) => o.trim().toLowerCase())).size !== 4) err(rel, `${id}: duplicate options`);
      if (q.options.some((o) => BAD.test(o))) err(rel, `${id}: forbidden option phrasing`);
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) { err(rel, `${id}: answer 0-3`); return; }
      answers.add(q.answer);
      { const L = q.options.map((o) => o.length); const others = L.filter((_, k) => k !== q.answer); const ratio = L[q.answer] / (others.reduce((a, b) => a + b, 0) / 3); if (ratio >= 1.3) err(rel, `${id}: correct option is ${ratio.toFixed(2)}x longer than the others (length gives the answer away)`); }
      if (!Array.isArray(q.wrongNotes) || q.wrongNotes.length !== 4) err(rel, `${id}: wrongNotes needs 4 entries`);
      else q.wrongNotes.forEach((n, k) => { if (k === q.answer ? n !== '' : (typeof n !== 'string' || n.length < 10)) err(rel, `${id}: wrongNotes[${k}] ${k === q.answer ? 'must be ""' : 'must be a sentence'}`); });
      if (typeof q.explanation !== 'string' || q.explanation.length < 40 || q.explanation.length > 900) err(rel, `${id}: explanation 40-900 chars`);
      if (typeof q.takeaway !== 'string' || q.takeaway.length < 10 || q.takeaway.length > 220) err(rel, `${id}: takeaway 10-220 chars`);
      const key = q.stem.trim().toLowerCase(); if (seen.has(key)) err(rel, `${id}: duplicate stem`); seen.add(key);
    });
    if (answers.size < 2) err(rel, 'answer index must vary within a file');
    if (nonRecall < 1) err(rel, 'needs at least one non-recall question');
  }
  const haveSet = new Set(have.map((f) => f.replace(/\.json$/, '')));
  const miss = conceptIds.filter((c) => !haveSet.has(c));
  missing += miss.length;
  if (coverage || domains.length) console.log(`${d}: ${haveSet.size}/${conceptIds.length} concepts have quizzes`);
}
console.log(`${errors ? '✗' : '✓'} quiz files: ${files}, questions: ${qs}, concepts without quiz: ${missing}, errors: ${errors}`);
process.exit(errors ? 1 : 0);
