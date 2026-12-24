import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.txt-to-csv',
  title: "Convert a delimited text file to CSV",
  assumes: 'Python 3',
  chapters: [{ slug: 'split-and-write', title: "Split each line, let csv.writer write it", load: () => import('./chapters/01-split-and-write') }],
});
