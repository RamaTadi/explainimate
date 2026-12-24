import type { Metadata } from 'next';
import Link from 'next/link';
import { ItemState } from '@/components/content/ItemState';
import { THINKING_LABEL } from '@/components/review/ItemReview';
import { manifest } from '@/lib/content/server';
import { SceneSlot } from '@/scene/SceneCanvas';
import { renderCaption } from '@/lesson/caption';

export const metadata: Metadata = { title: 'Think like a candidate' };

const TYPES = [
  { type: 'explain-simply', blurb: 'Explain a technical idea to someone with no background — without losing the truth.' },
  { type: 'first-principles', blurb: 'Trick questions that collapse once you reason from what the thing is for.' },
  { type: 'estimation', blurb: 'Business sense: anchor on how money and people actually behave.' },
  { type: 'experience', blurb: 'Questions about how you work: reviewing, mentoring, debugging, deciding, and evaluating — answer from your own experience.' },
  { type: 'case', blurb: 'Open problems: structure, prioritize, quantify, recommend.' },
] as const;

export default function ThinkIndex() {
  const items = manifest.items.filter((i) => i.section === 'thinking' && i.status === 'active');
  return (
    <div className="stack-lg">
      <header className="page-head">
        <SceneSlot kind="think" />
        <p className="eyebrow">Think like a candidate</p>
        <h1 className="h1">Reasoning and communication</h1>
        <p className="lede">The questions that separate people who memorized answers from people who understand. Each comes with a model answer, what the interviewer is really testing, weak answers, and follow-ups.</p>
      </header>
      {TYPES.map((t) => {
        const list = items.filter((i) => i.thinkingType === t.type);
        return (
          <section key={t.type} className="stack">
            <div>
              <h2 className="h3">{THINKING_LABEL[t.type]}</h2>
              <p className="small muted" style={{ margin: '4px 0 0' }}>
                {t.blurb}
              </p>
            </div>
            {list.length ? (
              <ul className="list list-raised">
                {list.map((it) => (
                  <li key={it.id}>
                    <Link href={`/think/${it.id}`} className="list-item">
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span className="title" style={{ display: 'block' }}>
                          {it.title}
                        </span>
                        <span className="sub" style={{ display: 'block' }}>
                          {renderCaption(it.summary)}
                        </span>
                      </span>
                      <ItemState id={it.id} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="card empty">Coming soon.</div>
            )}
          </section>
        );
      })}
    </div>
  );
}
