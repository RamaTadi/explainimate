#!/usr/bin/env python3
"""Scaffold the boilerplate of a coding question from docs/coding-questions/<domain>.json.
  python3 scripts/content/new-coding-question.py <qid> "<Title>" --topic <tag> --pre sql.a,sql.b --mins 1.3 --summary "..." [--assumes "PostgreSQL"]
Writes item.json (tags/difficulty from metadata), animation/index.tsx and a "Reported in" footer file
(content/<domain>/concepts/<qid>/.reported.md) that you paste at the end of explanation.md, then delete.
You still write explanation.md, recall.json and animation/chapters/01-<slug>.tsx."""
import argparse, json, os, re
from urllib.parse import urlparse
ap = argparse.ArgumentParser()
ap.add_argument('qid'); ap.add_argument('title'); ap.add_argument('--topic', required=True)
ap.add_argument('--pre', default=''); ap.add_argument('--mins', type=float, required=True)
ap.add_argument('--summary', required=True); ap.add_argument('--assumes', default=None)
ap.add_argument('--slug', default='walkthrough')
a = ap.parse_args()
dom = {'sqlc': 'sql-coding', 'pyc': 'python-coding'}[a.qid.split('.')[0]]
meta = {q['qid']: q for q in json.load(open(f'docs/coding-questions/{dom}.json'))}[a.qid]
RN = {'DE': 'data engineer', 'DS': 'data scientist', 'DA': 'data analyst'}
roles = [r for r in ('DE', 'DS', 'DA') if r in meta['roles']]
tags = ['role-' + r.lower() for r in roles] + ['co-' + re.sub(r'[^a-z0-9]+', '-', c.lower()).strip('-') for c in meta['companies']] + [a.topic]
d = f'content/{dom}/concepts/{a.qid}'; os.makedirs(d + '/animation/chapters', exist_ok=True)
json.dump({'id': a.qid, 'title': a.title, 'status': 'active', 'contentVersion': 1, 'difficulty': meta['difficulty'], 'tags': tags,
           'prerequisites': [p for p in a.pre.split(',') if p], 'summary': a.summary, 'estimatedAnimationMinutes': a.mins,
           'lastReviewedBy': 'claude 2026-12-24'}, open(d + '/item.json', 'w'), indent=2, ensure_ascii=False)
assumes = a.assumes or ('PostgreSQL' if dom == 'sql-coding' else 'Python 3')
open(d + '/animation/index.tsx', 'w').write(f"""import {{ defineLesson }} from '@/lesson';

export default defineLesson({{
  id: '{a.qid}',
  title: {json.dumps(a.title)},
  assumes: '{assumes}',
  chapters: [{{ slug: '{a.slug}', title: {json.dumps(a.title)}, load: () => import('./chapters/01-{a.slug}') }}],
}});
""")
if meta['sources'] or meta['companies']:
    who = (', '.join(meta['companies']) + '; ' if meta['companies'] else '') + ', '.join(RN[r] for r in roles) + ' roles'
    src = ', '.join(f'[{urlparse(u).netloc.replace("www.", "")}]({u})' for u in meta['sources'])
    open(d + '/.reported.md', 'w').write(f'**Listed in public interview-prep sources:** {who}. Sources: {src}.\n')
print('scaffolded', d, 'tags', tags)
