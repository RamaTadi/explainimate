/** One multiple-choice question as shipped to the browser (see scripts/content/build.ts). */
export interface QuizQ {
  /** question id, e.g. py.gil.mcq2 */
  i: string;
  /** concept id the question belongs to */
  c: string;
  /** domain id */
  dom: string;
  /** kind: recall | apply | predict | compare | debug */
  k: string;
  /** difficulty 1-3 */
  d: 1 | 2 | 3;
  /** stem (may contain `inline code` and ```fenced``` blocks) */
  s: string;
  /** exactly four options */
  o: string[];
  /** index of the correct option */
  a: number;
  /** why the correct option is correct */
  e: string;
  /** per-option note on why it is wrong ("" at the correct index) */
  w: string[];
  /** one-sentence memorable takeaway */
  t: string;
}

export type Confidence = 'guess' | 'think' | 'sure';

/** Per-question memory state (Leitner boxes, local to this browser). */
export interface QRecord {
  id: string;
  conceptId: string;
  dom: string;
  box: number;
  /** local date YYYY-MM-DD when the question is next due */
  due: string;
  seen: number;
  right: number;
  wrong: number;
  last: string;
  lastCorrect: boolean;
}

export interface QAttempt {
  id: string;
  qid: string;
  day: string;
  at: string;
  correct: boolean;
  conf: Confidence;
}

export type QuizMode = 'mixed' | 'new' | 'weak';
