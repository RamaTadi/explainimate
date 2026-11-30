import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.metaclasses',
  title: 'Metaclasses and class creation',
  assumes: 'Python 3',
  chapters: [
    { slug: 'classes-are-objects', title: 'Classes are objects', load: () => import('./chapters/01-classes-are-objects') },
    { slug: 'class-statement', title: 'What a class statement does', load: () => import('./chapters/02-class-statement') },
    { slug: 'your-own-metaclass', title: 'Your own metaclass', load: () => import('./chapters/03-your-own-metaclass') },
    { slug: 'simpler-tools', title: 'Simpler tools, and the answer', load: () => import('./chapters/04-simpler-tools') },
  ],
});
