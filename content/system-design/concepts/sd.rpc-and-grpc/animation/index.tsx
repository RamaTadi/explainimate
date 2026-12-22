import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.rpc-and-grpc',
  title: 'RPC and gRPC',
  assumes: 'Python and HTTP APIs',
  chapters: [{ slug: 'a-call-across-the-network', title: 'A call across the network', load: () => import('./chapters/01-a-call-across-the-network') }],
});
