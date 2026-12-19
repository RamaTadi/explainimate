import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.stream-joins',
  title: 'Stream-stream and stream-table joins',
  assumes: 'stream state and watermarks',
  chapters: [{ slug: 'buffer-until-match', title: 'Buffer until the match arrives', load: () => import('./chapters/01-buffer-until-match') }],
});
