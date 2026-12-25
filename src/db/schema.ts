/**
 * Postgres schema (Drizzle). Content lives in files; the database stores ONLY
 * users and their progress. Progress references content by the permanent string
 * `item_id` with NO foreign key to content — deprecating/merging content never
 * deletes user data. See docs/DATABASE.md.
 *
 * Everything lives in the `explainimate` schema (not `public`), so Supabase's
 * auto-generated Data API never exposes these tables; RLS is also enabled with
 * no policies as defense in depth (the table owner used by the app bypasses RLS).
 */
import { sql } from 'drizzle-orm';
import { boolean, doublePrecision, index, integer, jsonb, pgSchema, primaryKey, smallint, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

export const app = pgSchema('explainimate');

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' });

export const users = app.table('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  /** Lowercased, unique. */
  username: text('username').notNull().unique(),
  createdAt: ts('created_at').notNull().defaultNow(),
});

/**
 * One row per way to sign in (or recover). Adding email or OAuth later means new
 * `type` values here — no change to `users`.
 *   password       → secret_hash = argon2id(password)
 *   recovery_code  → secret_hash = argon2id(one-time code)
 *   (future) email → identifier = email address, verified_at set
 *   (future) google/github → identifier = provider subject id
 */
export const credentials = app.table(
  'credentials',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    type: text('type').notNull(),
    identifier: text('identifier'),
    secretHash: text('secret_hash'),
    verifiedAt: ts('verified_at'),
    createdAt: ts('created_at').notNull().defaultNow(),
    lastUsedAt: ts('last_used_at'),
  },
  (t) => [
    index('credentials_user_idx').on(t.userId),
    uniqueIndex('credentials_type_identifier_uq')
      .on(t.type, t.identifier)
      .where(sql`${t.identifier} is not null`),
  ],
);

export const sessions = app.table(
  'sessions',
  {
    /** sha256(token) hex — the raw token only ever lives in the user's cookie. */
    id: text('id').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: ts('created_at').notNull().defaultNow(),
    expiresAt: ts('expires_at').notNull(),
    lastSeenAt: ts('last_seen_at').notNull().defaultNow(),
    userAgent: text('user_agent'),
  },
  (t) => [index('sessions_user_idx').on(t.userId), index('sessions_expires_idx').on(t.expiresAt)],
);

export const cardState = app.table(
  'card_state',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    itemId: text('item_id').notNull(),
    section: text('section').notNull(),
    due: ts('due').notNull(),
    stability: doublePrecision('stability').notNull(),
    difficulty: doublePrecision('difficulty').notNull(),
    elapsedDays: doublePrecision('elapsed_days').notNull().default(0),
    scheduledDays: integer('scheduled_days').notNull().default(0),
    learningSteps: integer('learning_steps').notNull().default(0),
    reps: integer('reps').notNull().default(0),
    lapses: integer('lapses').notNull().default(0),
    state: smallint('state').notNull().default(0),
    lastReview: ts('last_review'),
    firstReviewedAt: ts('first_reviewed_at'),
    contentVersionSeen: integer('content_version_seen').notNull().default(1),
    updatedAt: ts('updated_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.itemId] }), index('card_state_due_idx').on(t.userId, t.due)],
);

/** Append-only. Never updated or deleted by the app (except account deletion cascade). */
export const reviewLog = app.table(
  'review_log',
  {
    id: uuid('id').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    itemId: text('item_id').notNull(),
    section: text('section').notNull(),
    rating: smallint('rating').notNull(),
    reviewedAt: ts('reviewed_at').notNull(),
    priorState: jsonb('prior_state'),
    contentVersion: integer('content_version').notNull().default(1),
  },
  (t) => [index('review_log_user_time_idx').on(t.userId, t.reviewedAt), index('review_log_user_item_idx').on(t.userId, t.itemId)],
);

export const userSettings = app.table('user_settings', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  dailyNewCap: integer('daily_new_cap').notNull().default(10),
  theme: text('theme').notNull().default('dark'),
  sessionMinutes: integer('session_minutes').notNull().default(15),
  updatedAt: ts('updated_at').notNull().defaultNow(),
});

export const lessonProgress = app.table(
  'lesson_progress',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    itemId: text('item_id').notNull(),
    chapter: integer('chapter').notNull().default(0),
    step: integer('step').notNull().default(0),
    updatedAt: ts('updated_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.itemId] })],
);

/** Fixed-window counters for login/signup rate limiting. */
export const rateLimits = app.table('rate_limits', {
  key: text('key').primaryKey(),
  count: integer('count').notNull().default(0),
  windowStart: ts('window_start').notNull().defaultNow(),
});

/**
 * Daily-quiz memory state, one row per (user, question). Question ids are permanent
 * strings (e.g. py.gil.mcq1) with NO foreign key to content. Last write (by `last_at`) wins.
 */
export const quizRecord = app.table(
  'quiz_record',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    questionId: text('question_id').notNull(),
    conceptId: text('concept_id').notNull(),
    domain: text('domain').notNull(),
    box: smallint('box').notNull().default(0),
    /** Local calendar day (YYYY-MM-DD) the question is next due. */
    dueDay: text('due_day').notNull(),
    seen: integer('seen').notNull().default(0),
    right: integer('right_count').notNull().default(0),
    wrong: integer('wrong_count').notNull().default(0),
    lastAt: ts('last_at').notNull(),
    lastCorrect: boolean('last_correct').notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.userId, t.questionId] }), index('quiz_record_due_idx').on(t.userId, t.dueDay)],
);

/** Append-only answer log (streaks and accuracy). */
export const quizAttempt = app.table(
  'quiz_attempt',
  {
    id: text('id').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    questionId: text('question_id').notNull(),
    day: text('day').notNull(),
    at: ts('at').notNull(),
    correct: boolean('correct').notNull(),
    confidence: text('confidence').notNull(),
  },
  (t) => [index('quiz_attempt_user_day_idx').on(t.userId, t.day)],
);
