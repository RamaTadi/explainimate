import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.virtual-machines-vs-containers',
  title: 'VMs vs containers (OS view)',
  assumes: 'A Linux server; Docker-style containers',
  chapters: [{ slug: 'how-many-kernels', title: 'How many kernels?', load: () => import('./chapters/01-how-many-kernels') }],
});
