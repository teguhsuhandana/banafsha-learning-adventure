# Banafsha Grade 2 Completion Control
**Last verified:** 17 December 2026  
**Production:** `b8cd7d3f7ba6ec9ace03689322e84c2df37af529` — Vercel READY  
**Purpose:** Single source of truth for remaining Grade 2 completion work and regression prevention.

## Executive status
- Production deployment `dpl_4vVYXpq9H16aVqJ4XJKKL8xoNc92` is READY on `main`; 24-hour Vercel runtime-error query returned no runtime errors.
- Current question quality counts: **6,754 reviewed_pass**, **268 duplicate_candidate**, **25 legacy_mapped_pending_review** (7,047 total).
- All 7,047 question rows have a non-null curriculum_unit_id. Among reviewed_pass: 6,676 use link type `mapped`; 78 use `generated_from`. The latter are linked rows, not unlinked questions.
- Reviewed MCQ integrity audit: zero rows with non-array options, zero with answer absent from options, and zero with duplicate options. 61 reviewed MCQs have three choices rather than four; this is not automatically invalid and must be judged against the question design.
- Cambridge practice: Listening **30/30 reviewed_pass** (browser speech-synthesis TTS, not studio-recorded audio); Writing **40/40 reviewed_pass** (short typed responses); Speaking **62 reviewed_pass + 9 pending**, but phrase-selection MCQs are not oral-production assessment.
- Cambridge Listening and Writing items are linked to canonical units: 30 Listening + 40 Writing. Global check now confirms zero reviewed questions with null unit ID.
- Math L06 / `MTH-GEO-03`: **68 reviewed_pass + 34 duplicate_candidate**. Math L08 / `MTH-NUM-07`: **25 reviewed_pass + 20 duplicate_candidate**. Duplicate candidates are excluded from usable-question totals. A sample of L06 reviewed questions shows repeated sentence-template patterns; quality/variety needs a deeper pedagogical audit before adding more.
- Pancasila B02 / `PPK-2`: **100 reviewed_pass + 18 duplicate_candidate**.
- Curriculum inventory: **61 Grade 2 units** — 37 `ready`, 24 `needs_review`. Unit-specific learning supports were drafted for the 24, but source validation and pedagogical sign-off remain required.
- Duplicate audit: all 268 duplicate candidates point to an existing target; 196 have exact prompt matches with their target. The remaining 72 are linked as duplicate candidates but require semantic review. No candidate was automatically reinstated or deleted.
- No claim of authenticated child-session QA or full pedagogical sign-off is made.

## 1. Completed and verified
| Work | Result | Evidence |
|---|---|---|
| Structural MCQ repair | 77 safely reconstructable items repaired; 20 ambiguous items quarantined | Supabase migration `20261217021828_repair_malformed_mcq_options_and_quarantine_ambiguous` |
| Reviewed MCQ invariants | No missing answer choices, duplicate choices, or non-array MCQ options | Global SQL audit, 17 Dec 2026 |
| Cambridge Listening | 30 TTS listening items, answer choices and explanations | Supabase migration `20261217041000_seed_cambridge_grade2_tts_listening_practice_30` |
| Cambridge Writing | 40 short typed-response items | Supabase migration `20261217042000_expand_cambridge_grade2_typed_writing_to_40` |
| Cambridge unit mapping | 30 Listening + 40 Writing linked to canonical unit IDs | Migration `20261217120000_link_cambridge_listening_writing_questions_to_units`; post-write 30/30 and 40/40 |
| Global unit linkage | 0 reviewed questions with null curriculum_unit_id; 78 use generated_from and are still linked | Global SQL audit, 17 Dec 2026 |
| 24 unit learning supports | Unit-specific examples, misconceptions and home activities populated | Migration `20261217040000_complete_grade2_unit_examples_misconceptions_home_practice`; units remain `needs_review` |
| Enrichment gate | Prerequisite check implemented for direct skill URL and unit launch | PR #28; CI passed |
| PR #29 release | Merged; Cambridge mapping and completion-control documentation | Commit `b8cd7d3f7ba6ec9ace03689322e84c2df37af529`; Vercel READY |

## 2. Remaining work — required before completion
| Workstream | Verified state | Required action |
|---|---|---|
| Math L06 question bank | 68 reviewed_pass, 34 duplicate_candidate; repeated template patterns observed in sample | Audit existing 68 for meaningful coverage and variety first; add only genuinely distinct, validated items |
| Math L08 question bank | 25 reviewed_pass, 20 duplicate_candidate | Review coverage and quality; add genuinely distinct items toward the 100-item target |
| Pancasila B02 | 100 reviewed_pass, 18 duplicate_candidate | Audit coverage and distractors; no extra questions required merely to meet count |
| Cambridge Speaking | 62 reviewed_pass + 9 pending; phrase-selection MCQs are not oral production | Build spoken-response assessment with learner speech/transcript or adult-observation rubric, persist attempt and feedback; retain MCQ as warm-up only |
| 24 curriculum units | All `needs_review` | Validate every unit against source documents and inspect objectives, examples, misconceptions, practice and mapped questions before sign-off |
| Pending questions | 25 `legacy_mapped_pending_review` | Resolve individually; malformed choices or modality mismatch remain quarantined until repaired and reviewed |
| Duplicate candidates | 268; all duplicate_of targets exist; 196 exact prompt matches | Review remaining semantic pairs and preserve audit trail; never reinstate solely by row count |
| Curriculum inventory | 61 units; 37 ready, 24 needs_review | Verify subject classification and six IPAS learning tracks against intended product progression |
| Authenticated learner QA | Not completed | Test account/profile selection, lesson, quiz, audio, typed answer, save, history, retry and recovery |
| Production E2E regression | Not completed | Run complete learner journey on exact production deployment and inspect runtime errors |

## 3. Release gates
Do not mark the project 100% until all gates pass:
1. Each unit has a specific, observable objective and a source reference that has been checked.
2. Examples teach the target skill before questions assess it.
3. Every active item has correct subject, skill and unit mapping, age-appropriate language, valid answer key, distinct options and a teaching explanation.
4. Duplicate candidates and pending items are excluded from learner delivery.
5. Listening uses audible input; Speaking elicits spoken output; Writing elicits written output.
6. Enrichment is optional and prerequisite-gated without blocking school-core learning.
7. Authenticated learner progress, identity, persistence, history, retry and recovery pass.
8. TypeScript, unit tests, production build and targeted E2E tests pass.
9. Production is READY on the exact reviewed commit.

## 4. Regression-prevention protocol
- Do not bulk-promote units or questions based on row counts.
- Every data change must have a versioned SQL migration and a before/after query.
- Every app change must pass typecheck, unit tests and production build before merge.
- Keep uncertain items quarantined; never guess a key, source, media asset or curriculum mapping.
- Re-run invariants: mapping, duplicate prompts/options, answer membership, malformed MCQs, missing media, age/grade fit and quality status.
- Record exact commit, migration, deployment ID/state, counts and limitations.
- Do not treat a three-choice MCQ as malformed solely because it has three options; validate its design and answer integrity.

## 5. Completion definition
The project is complete only when all unit content and learner-facing questions have passed pedagogical review, modality-specific assessment is implemented, enrichment gates work, authenticated learner QA and end-to-end production regression pass, and Production is READY on the exact reviewed commit. A READY deployment alone is not completion.
