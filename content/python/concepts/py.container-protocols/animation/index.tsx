import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.container-protocols',
  title: 'Container protocols: __len__, __getitem__, __contains__',
  assumes: 'Python 3',
  chapters: [{ slug: 'syntax-becomes-method-calls', title: 'Syntax becomes method calls', load: () => import('./chapters/01-syntax-becomes-method-calls') }],
});
