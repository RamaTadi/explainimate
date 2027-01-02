'use client';
import { THINKING_LABEL } from '@/lib/think-order';
import Link from 'next/link';
import { useState } from 'react';
import type { ItemBody, Section } from '@/content/schema';
import type { CardRecord, RatingValue } from '@/lib/srs/scheduler';
import { LessonSection } from '@/components/content/LessonSection';
import { Attempt } from './Attempt';
import { RatingBar } from './RatingBar';

export function hrefFor(kind: ItemBody['kind'], section: Section, domain: string, id: string) {
  if (section === 'thinking') return `/think/${id}`;
  if (section === 'dsa') return `/concepts/dsa/${id}`;
  return kind === 'concept' ? `/concepts/${domain}/${id}` : `/questions/${domain}/${id}`;
}

interface Props {
  body: ItemBody;
  section: Section;
  domain: string;
  card: CardRecord | null | undefined;
  onRate: (r: RatingValue) => void | Promise<void>;
  /** Which recall prompt to use for concepts (rotates across reviews). */
  promptIndex?: number;
  /** Show explanation inline (for new concepts in Today). */
  isNew?: boolean;
}

/** Unified review card used by Today and by item pages. */
export function ItemReview({ body, section, domain, card, onRate, promptIndex = 0, isNew }: Props) {
  const [revealed, setRevealed] = useState(false);
  const [lessonOpen, setLessonOpen] = useState(false);
  if (body.kind === 'concept') {
    const p = body.recall[promptIndex % body.recall.length]!;
    const chapters = body.chapters ?? [];
    const minutes = Math.max(1, Math.round(chapters.reduce((a, c) => a + c.durationMs, 0) / 60000));
    // The lesson plays right here so the learner never leaves the session.
    const lesson =
      chapters.length > 0 &&
      (lessonOpen ? (
        <div className="stack fade-in" id="today-lesson" style={{ scrollMarginTop: 72 }}>
          <LessonSection id={body.id} chapters={chapters} />
          <div className="row">
            <button className="btn btn-sm" onClick={() => setLessonOpen(false)}>
              Hide lesson
            </button>
            <span className="tiny faint">When you’re done, answer the prompt below — it stays right here.</span>
          </div>
        </div>
      ) : (
        <div className="row">
          <button className={`btn ${isNew ? '' : 'btn-sm'}`} onClick={() => {
              setLessonOpen(true);
              requestAnimationFrame(() => document.getElementById('today-lesson')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
            }}
          >
            {isNew ? 'Watch the visual lesson' : 'Rewatch the lesson'} · {minutes} min ▸
          </button>
          <Link className="tiny faint" href={`${hrefFor('concept', section, domain, body.id)}?from=today`}>
            Open full page
          </Link>
        </div>
      ));
    return (
      <div className="stack-lg">
        {isNew && (
          <div className="stack">
            <p className="eyebrow">New concept · learn it first</p>
            <h2 className="h2">{body.title}</h2>
            <div className="prose" dangerouslySetInnerHTML={{ __html: body.explanationHtml }} />
            {lesson}
          </div>
        )}
        <div className="stack">
          {!isNew && (
            <p className="eyebrow">
              Concept · <Link href={hrefFor('concept', section, domain, body.id)}>{body.title}</Link>
            </p>
          )}
          {p.promptHtml ? <p className="review-prompt" dangerouslySetInnerHTML={{ __html: p.promptHtml }} /> : <p className="review-prompt">{p.prompt}</p>}
          {!isNew && lesson}
          <Attempt revealed={revealed} onReveal={() => setRevealed(true)}>
            <div className="stack fade-in">
              <div className="answer-block">
                <p className="answer-label">Model answer</p>
                {p.answerHtml ? (
                  <div className="prose" dangerouslySetInnerHTML={{ __html: p.answerHtml }} />
                ) : (
                  <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{p.answer}</p>
                )}
              </div>
              <RatingBar card={card} itemId={body.id} section={section} onRate={onRate} />
            </div>
          </Attempt>
        </div>
      </div>
    );
  }
  if (body.kind === 'question') {
    return (
      <div className="stack">
        <p className="eyebrow card-label">Interview question</p>
        <p className="review-prompt" dangerouslySetInnerHTML={{ __html: body.promptHtml }} />
        <Attempt revealed={revealed} onReveal={() => setRevealed(true)}>
          <div className="stack fade-in">
            <div className="answer-block">
              <p className="answer-label">Model answer</p>
              <div className="prose" dangerouslySetInnerHTML={{ __html: body.answerHtml }} />
            </div>
            <div>
              <p className="answer-label">A strong answer covers</p>
              <ul className="bullets">
                {body.strongAnswerCovers.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="answer-label">Common wrong answers</p>
              <ul className="wrong-list">
                {body.commonWrongAnswers.map((w) => (
                  <li key={w.answer}>
                    <strong>“{w.answer}”</strong>
                    <span className="small muted">{w.whyWrong}</span>
                  </li>
                ))}
              </ul>
            </div>
            {body.followUps.length > 0 && <FollowUps items={body.followUps} />}
            <RatingBar card={card} itemId={body.id} section={section} onRate={onRate} />
          </div>
        </Attempt>
      </div>
    );
  }
  return (
    <div className="stack">
      <p className="eyebrow card-label">Think like a candidate · {THINKING_LABEL[body.type]}</p>
      <p className="review-prompt" dangerouslySetInnerHTML={{ __html: body.promptHtml }} />
      <Attempt revealed={revealed} onReveal={() => setRevealed(true)} placeholder="Answer as you would in the interview — out loud or typed. Then reveal.">
        <div className="stack fade-in">
          <div className="notice notice-info">
            <strong>What the interviewer is really testing: </strong>
            {body.interviewerIsTesting}
          </div>
          <div className="answer-block">
            <p className="answer-label">Model answer</p>
            <div className="prose" dangerouslySetInnerHTML={{ __html: body.modelAnswerHtml }} />
          </div>
          <div>
            <p className="answer-label">Weak answers</p>
            <ul className="wrong-list">
              {body.weakAnswers.map((w) => (
                <li key={w.answer}>
                  <strong>“{w.answer}”</strong>
                  <span className="small muted">{w.whyWrong}</span>
                </li>
              ))}
            </ul>
          </div>
          <FollowUps items={body.followUps} />
          <RatingBar card={card} itemId={body.id} section={section} onRate={onRate} />
        </div>
      </Attempt>
    </div>
  );
}

function FollowUps({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div>
      <p className="answer-label">Follow-up questions</p>
      <div className="stack" style={{ gap: 8 }}>
        {items.map((f) => (
          <details key={f.q} className="card" style={{ padding: '12px 16px' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 560 }}>{f.q}</summary>
            <p className="small muted" style={{ margin: '8px 0 0' }}>
              {f.a}
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}
