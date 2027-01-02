/**
 * Content schemas. Content lives in files under content/; the database only stores
 * user progress keyed by these permanent item IDs. See docs/CONTENT_GUIDE.md.
 */
import { z } from 'zod';

/** Permanent, human-readable IDs: `<prefix>.<slug>[.<slug>...]`, lowercase kebab segments. */
export const ITEM_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)+$/;
export const DOMAIN_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const itemId = z.string().regex(ITEM_ID_RE, 'IDs look like `py.mutable-default-args`');

export const statusSchema = z.enum(['active', 'deprecated', 'merged']);
export type ItemStatus = z.infer<typeof statusSchema>;

/** Which app section a domain feeds. `domains` = Concepts + Questions tabs. */
export const domainSectionSchema = z.enum(['domains', 'dsa', 'thinking']);
export type DomainSection = z.infer<typeof domainSectionSchema>;

export const domainSchema = z
  .object({
    id: z.string().regex(DOMAIN_ID_RE),
    title: z.string().min(1),
    /** Prefix every item ID in this domain must start with, e.g. `py` → `py.gil`. */
    idPrefix: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    order: z.number().int(),
    section: domainSectionSchema.default('domains'),
    /** Soft targets — guidance only, never enforced as limits. */
    softTarget: z.object({ concepts: z.number().int().nonnegative(), questions: z.number().int().nonnegative() }),
    description: z.string().min(1),
    /** 1–4 character monogram shown in the domain tile (e.g. "Py", "SQL"). */
    icon: z.string().min(1).max(4),
  })
  .strict();
export type Domain = z.infer<typeof domainSchema>;

const lifecycle = {
  id: itemId,
  title: z.string().min(1),
  status: statusSchema,
  /** Required when status is `merged`: the ID that replaces this item. */
  replacedBy: itemId.optional(),
  /** Bump on every rewrite. If the MEANING changes, create a new ID instead. */
  contentVersion: z.number().int().positive(),
  difficulty: z.number().int().min(1).max(5),
  tags: z.array(z.string().min(1)).default([]),
  prerequisites: z.array(itemId).default([]),
  /** Who last checked this item for accuracy, e.g. "claude-accuracy-pass 2026-11-28". */
  lastReviewedBy: z.string().min(1),
};

export const conceptItemSchema = z
  .object({
    ...lifecycle,
    summary: z.string().min(1).max(400),
    estimatedAnimationMinutes: z.number().positive(),
    /** DSA only: whether this is a reusable pattern or a concrete problem. */
    kind: z.enum(['concept', 'pattern', 'problem']).default('concept'),
  })
  .strict();
export type ConceptItem = z.infer<typeof conceptItemSchema>;

export const recallSchema = z
  .object({
    prompts: z
      .array(
        z
          .object({
            id: z.string().regex(/^[a-z0-9-]+$/),
            prompt: z.string().min(1),
            answer: z.string().min(1),
          })
          .strict(),
      )
      .length(1),
  })
  .strict();
export type Recall = z.infer<typeof recallSchema>;

const wrongAnswer = z.object({ answer: z.string().min(1), whyWrong: z.string().min(1) }).strict();

export const questionItemSchema = z
  .object({
    ...lifecycle,
    prompt: z.string().min(1),
    /** Markdown model answer. */
    answer: z.string().min(1),
    strongAnswerCovers: z.array(z.string().min(1)).min(2),
    commonWrongAnswers: z.array(wrongAnswer).min(1),
    followUps: z.array(z.object({ q: z.string().min(1), a: z.string().min(1) }).strict()).default([]),
    /** Concept IDs this question draws on (shown as "learn first" links). */
    relatedConcepts: z.array(itemId).default([]),
  })
  .strict();
export type QuestionItem = z.infer<typeof questionItemSchema>;

export const thinkingTypeSchema = z.enum(['explain-simply', 'first-principles', 'estimation', 'case', 'experience']);
export type ThinkingType = z.infer<typeof thinkingTypeSchema>;

export const thinkingItemSchema = z
  .object({
    ...lifecycle,
    type: thinkingTypeSchema,
    prompt: z.string().min(1),
    /** Markdown model answer. */
    modelAnswer: z.string().min(1),
    interviewerIsTesting: z.string().min(1),
    weakAnswers: z.array(wrongAnswer).min(1),
    followUps: z.array(z.object({ q: z.string().min(1), a: z.string().min(1) }).strict()).min(1),
    relatedConcepts: z.array(itemId).default([]),
  })
  .strict();
export type ThinkingItem = z.infer<typeof thinkingItemSchema>;

/** Review sections. All share one FSRS engine and one card model. */
export type Section = 'concept' | 'question' | 'thinking' | 'dsa';
export type ItemKind = 'concept' | 'question' | 'thinking';

export interface ChapterMeta {
  slug: string;
  title: string;
  steps: number;
  checkpoints: number;
  /** Total narration time at 1× in milliseconds. */
  durationMs: number;
}

/** Lightweight metadata for every item, produced by `npm run content:build`. */
export interface ManifestItem {
  id: string;
  kind: ItemKind;
  section: Section;
  domain: string;
  title: string;
  status: ItemStatus;
  replacedBy?: string;
  contentVersion: number;
  difficulty: number;
  tags: string[];
  prerequisites: string[];
  summary: string;
  /** Position within the domain (stable ordering for "new" cards). */
  order: number;
  /** Concepts only. */
  conceptKind?: 'concept' | 'pattern' | 'problem';
  estimatedAnimationMinutes?: number;
  chapters?: ChapterMeta[];
  lessonDurationMs?: number;
  /** Questions / thinking only. */
  thinkingType?: ThinkingType;
  relatedConcepts?: string[];
}

export interface ManifestDomain extends Domain {
  counts: { concepts: number; questions: number; active: number };
}

export interface Manifest {
  version: 1;
  generatedAt: string;
  domains: ManifestDomain[];
  items: ManifestItem[];
}

/** Slim manifest shipped to the browser for queue building. */
export interface ClientManifestItem {
  id: string;
  k: ItemKind;
  s: Section;
  d: string;
  t: string;
  st: ItemStatus;
  r?: string;
  v: number;
  o: number;
  p?: string[];
  df: number;
}
export interface ClientManifest {
  version: 1;
  generatedAt: string;
  domains: { id: string; title: string; section: DomainSection; order: number; icon: string }[];
  items: ClientManifestItem[];
}

/** Per-item body, served from /content/items/<id>.json for the review UI. */
export type ItemBody =
  | {
      kind: 'concept';
      id: string;
      title: string;
      summary: string;
      explanationHtml: string;
      recall: (Recall['prompts'][number] & { promptHtml?: string; answerHtml?: string })[];
      /** Lesson chapters (so Today can play the lesson inline). Absent when there is no lesson. */
      chapters?: { slug: string; title: string; durationMs: number }[];
    }
  | {
      kind: 'question';
      id: string;
      title: string;
      promptHtml: string;
      answerHtml: string;
      strongAnswerCovers: string[];
      commonWrongAnswers: { answer: string; whyWrong: string }[];
      followUps: { q: string; a: string }[];
      relatedConcepts: string[];
    }
  | {
      kind: 'thinking';
      id: string;
      title: string;
      type: ThinkingType;
      promptHtml: string;
      modelAnswerHtml: string;
      interviewerIsTesting: string;
      weakAnswers: { answer: string; whyWrong: string }[];
      followUps: { q: string; a: string }[];
      relatedConcepts: string[];
    };
