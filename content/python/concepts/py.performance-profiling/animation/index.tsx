import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.performance-profiling',
  title: 'Measuring speed: timeit and cProfile',
  assumes: 'Python 3',
  chapters: [{ slug: 'measure-dont-guess', title: "Measure, don't guess", load: () => import('./chapters/01-measure-dont-guess') }],
});
