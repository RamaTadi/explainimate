import type { SegmentEntry } from '../../segment';

/** Stands in for a topic that is not made yet: five seconds of an "under construction" clay card. */
export const stub = (id: string, title: string): SegmentEntry => ({
  meta: {
    id, title, tagline: 'still being shaped', chapterLabel: title, duration: 5,
    notes: [{ at: 0, title, body: ['This part of the film is still being made. It will appear here soon.'] }],
  },
  load: () => import('./scene'),
});
