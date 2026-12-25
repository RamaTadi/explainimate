import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.service-mesh-and-sidecar',
  title: 'Service mesh and sidecars',
  assumes: 'web applications',
  chapters: [{ slug: 'a-proxy-beside-each-service', title: 'A proxy beside each service', load: () => import('./chapters/01-a-proxy-beside-each-service') }],
});
