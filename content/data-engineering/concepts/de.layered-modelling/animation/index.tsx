import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.layered-modelling',
  title: 'Staging, intermediate, marts layering',
  assumes: 'a dbt project of SQL models in a warehouse',
  chapters: [{ slug: 'three-layers', title: 'Three layers, three jobs', load: () => import('./chapters/01-three-layers') }],
});
