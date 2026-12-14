# BANAFSHA Learning Adventure

BANAFSHA is a family learning application for elementary-school learners. Parents manage child profiles, learning materials, practice sessions, and progress reports. Children use the adventure interface to learn through short, low-pressure activities.

## Product principles

- Child progress is scoped to a canonical Supabase `student_id`; display names are not identifiers.
- Learning should be calm and encouraging. There are no timers or lives.
- The six learning areas are Mathematics, Bahasa Indonesia, English, IPAS, Pendidikan Pancasila, and Seni & Budaya.
- Uploaded source text is preserved separately from AI-generated study guides. Parents review materials before approval.
- The question bank is paginated and curriculum-aware; question count alone is not a quality measure.

## Technology

- Next.js App Router, React, TypeScript
- Supabase Auth, Postgres, Row Level Security, and private Storage
- Vercel Production deployment
- Gemini API for assisted question and learning-material generation

## Local development

Requirements: Node.js 20.19+ and pnpm.

```bash
pnpm install
pnpm dev
```

Required environment variables are managed in the Vercel project. Never commit API keys, Supabase service-role credentials, or private environment files.

## Quality checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Before merging a change that touches learner data, verify:
1. Parent A cannot read or modify Parent B's records.
2. Switching child profiles changes history, mastery, recommendations, and reports.
3. Quiz attempts, per-question results, mistakes, and notes retain the selected `student_id`.
4. Uploads preserve extracted source text even if optional AI summarization fails.
5. The stable Production alias is verified after the deployment reaches READY.

## Database changes

SQL migrations live in `supabase/migrations/`. Apply additive schema changes through the Supabase migration workflow and verify the resulting columns, policies, and indexes. Do not edit production data manually to make application tests pass.

## Learning design

The app supports six subjects and should progressively add varied assessment evidence: selected response, short response, explanation, reading/listening comprehension, observation, and creative work. Match the assessment method to the skill being taught. Use formative feedback and repeated practice; do not label a child as having mastered a concept from one short quiz alone.
