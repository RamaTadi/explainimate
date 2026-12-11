import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.iou-nms',
  title: 'Object detection basics: IoU and NMS',
  assumes: 'CNNs that output predictions for an image',
  chapters: [{ slug: 'overlap-and-prune', title: 'Overlap and prune', load: () => import('./chapters/01-overlap-and-prune') }],
});
