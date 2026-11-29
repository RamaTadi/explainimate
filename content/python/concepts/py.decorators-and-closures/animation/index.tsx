import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.decorators-and-closures',
  title: 'Decorators and closures',
  assumes: 'Python 3',
  chapters: [
    { slug: 'functions-are-objects', title: 'Functions are objects', load: () => import('./chapters/01-functions-are-objects') },
    { slug: 'closures-and-cells', title: 'Closures: variables that outlive their frame', load: () => import('./chapters/02-closures-and-cells') },
    { slug: 'decorator-is-sugar', title: '`@` is just assignment', load: () => import('./chapters/03-decorator-is-sugar') },
    { slug: 'functools-wraps', title: 'Keeping identity: functools.wraps', load: () => import('./chapters/04-functools-wraps') },
    { slug: 'arguments-and-stacking', title: 'Decorators with arguments, and stacking', load: () => import('./chapters/05-arguments-and-stacking') },
  ],
});
