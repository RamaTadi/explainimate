import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.late-arriving-data',
  title: 'Late-arriving data (batch view)',
  assumes: 'a daily batch pipeline and SQL',
  chapters: [{ slug: 'lookback-window', title: 'A Monday sale arrives on Wednesday', load: () => import('./chapters/01-lookback-window') }],
});
