/** Order of the sections on the Think index; previous/next on a question follows the same order. */
export const THINK_TYPE_ORDER = ['explain-simply', 'first-principles', 'estimation', 'experience', 'case'] as const;

/** Section names. Kept out of client components so that server pages can read them too. */
export const THINKING_LABEL: Record<string, string> = {
  'explain-simply': 'Explain it simply',
  'first-principles': 'First principles',
  experience: 'Experience and judgment',
  estimation: 'Business sense · estimation',
  case: 'Open case',
};
