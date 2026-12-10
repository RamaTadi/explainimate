/**
 * Public API for lesson authors. Content files import ONLY from '@/lesson'.
 * See docs/ANIMATION_STYLE.md and .claude/skills/concept-animation/SKILL.md.
 */
export { defineLesson, defineChapter, stepDuration } from './types';
export type { LessonDef, ChapterDef, ChapterRef, StepDef, SceneProps, Checkpoint } from './types';
export { useLessonClock } from './clock';
export * from './primitives/base';
export * from './primitives/shapes';
export * from './primitives/data';
export * from './primitives/graphs';
export * from './primitives/systems';
export * from './primitives/code';
export * from './primitives/charts';
export * from './primitives/flow';
export * from './primitives/sweep';
