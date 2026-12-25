import type { ManifestItem } from '@/content/schema';
import type { SearchItem } from './ConceptSearch';

/** Only the fields the search list needs, so the client payload stays small. */
export const slim = (i: ManifestItem): SearchItem => ({
  id: i.id,
  domain: i.domain,
  title: i.title,
  summary: i.summary,
  tags: i.tags,
  difficulty: i.difficulty,
  lessonDurationMs: i.lessonDurationMs,
});
