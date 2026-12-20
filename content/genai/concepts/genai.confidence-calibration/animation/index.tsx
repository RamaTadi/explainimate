import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'genai.confidence-calibration',
  title: 'Confidence and calibration of LLMs',
  assumes: 'hallucination, and calibration with reliability diagrams; Python 3 for the code',
  chapters: [{ slug: 'reliability-plot', title: 'Does 0.9 mean 90%?', load: () => import('./chapters/01-reliability-plot') }],
});
