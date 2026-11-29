import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.metaclasses',
  title: 'Metaclasses and class creation',
  assumes: 'CPython 3.12 (outputs verified on 3.12.3; 3.13 differences noted)',
  chapters: [
    { slug: 'classes-are-objects', title: 'Classes are objects', load: () => import('./chapters/01-classes-are-objects') },
    { slug: 'class-statement', title: 'The class statement, step by step', load: () => import('./chapters/02-class-statement') },
    { slug: 'which-metaclass', title: 'Which metaclass?', load: () => import('./chapters/03-which-metaclass') },
    { slug: 'prepare-namespace', title: '__prepare__ and the body namespace', load: () => import('./chapters/04-prepare-namespace') },
    { slug: 'inside-type-new', title: 'Inside type.__new__', load: () => import('./chapters/05-inside-type-new') },
    { slug: 'new-init-call', title: '__new__, __init__ and __call__', load: () => import('./chapters/06-new-init-call') },
    { slug: 'conflicts', title: 'Metaclass conflicts', load: () => import('./chapters/07-conflicts') },
    { slug: 'simpler-tools', title: 'Simpler tools, and the interview answer', load: () => import('./chapters/08-simpler-tools') },
  ],
});
