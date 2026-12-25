import type { ComponentType } from 'react';

/**
 * A predict-then-reveal pause. The player stops BEFORE revealing the step that
 * carries the checkpoint, asks the question over the previous visual state, and
 * reveals the step after the learner commits to an answer (or skips).
 */
export interface Checkpoint {
  prompt: string;
  /** Multiple choice options. Omit for a free "think about it, then reveal" pause. */
  options?: string[];
  /** Index into options of the correct answer. */
  answer?: number;
  /** Shown after answering; explains why. */
  explanation: string;
}

export interface StepDef {
  /**
   * Narration shown under the stage. Supports `code`, **bold** and *accent*.
   * Captions are always visible (accessibility) — they ARE the voice-over.
   */
  caption: string;
  /** Milliseconds at 1×. Defaults to reading time of the caption (min 4.5s). */
  duration?: number;
  checkpoint?: Checkpoint;
  /** Author notes: assumptions, versions, sources. Visible in the player's notes panel. */
  notes?: string;
}

export interface SceneProps {
  /** Current step index within the chapter (0-based). */
  step: number;
}

export interface ChapterDef {
  title: string;
  steps: StepDef[];
  /** Renders the visual state for the current step. Use primitives from '@/lesson'. */
  Scene: ComponentType<SceneProps>;
  /** Stage size in SVG user units. Default 1000 × 750. */
  viewBox?: { w: number; h: number };
}

export interface ChapterRef {
  slug: string;
  title: string;
  load: () => Promise<{ default: ChapterDef }>;
}

export interface LessonDef {
  id: string;
  title: string;
  /** Which tool / version the lesson describes, e.g. "CPython 3.12". Shown in the player. */
  assumes?: string;
  chapters: ChapterRef[];
}

export const defineLesson = (l: LessonDef): LessonDef => l;
export const defineChapter = (c: ChapterDef): ChapterDef => c;

const WORDS_PER_MS = 1 / 300; // ~200 wpm with breathing room
export function stepDuration(s: StepDef): number {
  if (s.duration) return s.duration;
  const words = s.caption.split(/\s+/).filter(Boolean).length;
  return Math.max(4500, Math.round(words / WORDS_PER_MS) + 1200);
}
