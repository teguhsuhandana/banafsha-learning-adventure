# Banafsha Grade 2 Completion Control
**Last verified:** 17 December 2026  
**Production:** `89c5ece8adc2f17446136f8cefdc1833a215b0fc` — Vercel READY  
**Purpose:** Single source of truth for remaining Grade 2 completion work and regression prevention.

## Executive status
- Production deployment is READY and PR #28 is merged.
- Current question quality counts: **6,754 reviewed_pass**, **268 duplicate_candidate**, **25 legacy_mapped_pending_review** (7,047 total).
- Cambridge practice: Listening **30/30 reviewed_pass** (browser speech-synthesis TTS, not studio-recorded audio); Writing **40/40 reviewed_pass** (short typed responses); Speaking **62 reviewed_pass + 9 pending**, but the MCQ phrase-selection format is not oral-production assessment.
- Cambridge Listening and Writing items are now mapped to their canonical units: 30/30 to `CAM-ESL-S2-LIS`, 40/40 to `CAM-ESL-S2-WRITE`. This fixes the previous 65 reviewed questions without a curriculum-unit link.
- Math L06 / `MTH-GEO-03`: **68 reviewed_pass + 34 duplicate_candidate**. Math L08 / `MTH-NUM-07`: **25 reviewed_pass + 20 duplicate_candidate**. The duplicate candidates must not be counted as usable questions.
- Pancasila B02 / `PPK-2`: **100 reviewed_pass + 18 duplicate_candidate**.
- Curriculum inventory: **61 units**. Twenty-four units remain `needs_review`; unit-specific objectives, concepts, teaching sequences, worked examples, misconceptions, home activities and mastery evidence were drafted, but source validation and pedagogical sign-off are still required.
- No claim of authenticated child-session QA or full pedagogical sign-off is made.

## 1. Completed and verified
| Work | Result | Evidence |
|---|---|---|
| Structural MCQ repair | 77 safely reconstructable items repaired; 20 ambiguous items quarantined | Supabase migration `20261217021828_repair_malformed_mcq_options_and_quarantine_ambiguous` |
| Active malformed-option regression | 0 active MCQs matched the malformed-option signature in the last recorded audit | Round 2 audit |
| Cambridge Listening | 30 TTS listening items, answer choices and explanations | Supabase migration `20261217041000_seed_cambridge_grade2_tts_listening_practice_30` |
| Cambridge Writing | 40 short typed-response items | Supabase migration `20261217042000_expand_cambridge_grade2_typed_writing_to_40` |
| Cambridge unit mapping | 30 Listening + 40 Writing linked to canonical unit IDs | Migration `20261217120000_link_cambridge_listening_writing_questions_to_units`; post-write count 30/30 and 40/40 |
| 24 unit learning supports | Unit-specific examples, misconceptions and home activities populated | Migration `20261217040000_complete_grade2_unit_examples_misconceptions_home_practice`; units remain `needs_review` |
| Enrichment gate | Prerequisite check implemented for direct skill URL and unit launch | PR #28; CI passed |
| PR #28 release | Merged; TypeScript, unit tests, production build passed | Commit `89c5ece8adc2f17446136f8cefdc1833a215b0fc`; Vercel deployment READY |

## 2. Remaining work — required before completion
| Workstream | Verified state | Required action |
|---|---|---|
| Math L06 question bank | 68 reviewed_pass, 34 duplicate_candidate | Add 32 genuinely distinct, mapped, reviewed items to reach 100 |
| Math L08 question bank | 25 reviewed_pass, 20 duplicate_candidate | Add 75 genuinely distinct, mapped, reviewed items to reach 100 |
| Pancasila B02 | 100 reviewed_pass, 18 duplicate_candidate | Audit coverage and distractors; no extra questions required merely to meet count |
| Cambridge Speaking | 62 reviewed_pass + 9 pending; phrase-selection MCQs are not oral production | Build a spoken-response flow with learner audio/transcript or adult-observation rubric, persist attempt and feedback; retain MCQ as warm-up only |
| 24 curriculum units | All `needs_review` | Validate every unit against source documents and inspect learning objective, examples, misconceptions, practice and mapped questions before sign-off |
| Pending questions | 25 `legacy_mapped_pending_review` | Resolve individually; malformed choices or modality mismatch remain quarantined until repaired and reviewed |
| Duplicate candidates | 268 | Audit duplicate pairs and preserve archive; only reinstate after content-level review |
| Curriculum inventory | 61 units; IPAS classification requires verification | Reconcile 60/61 inventory reporting and validate all six IPAS learning tracks against intended product progression |
| Unlinked reviewed questions | 65 Cambridge records fixed; re-run global query | Confirm no unexplained reviewed items remain without a unit link |
| Authenticated learner QA | Not completed | Test account/profile selection, lesson, quiz, audio, typed answer, save, history, retry and recovery |
| Production E2E regression | Not completed | Run complete learner journey on the exact production deployment and inspect runtime errors |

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

## 5. Completion definition
The project is complete only when all unit content and learner-facing questions have passed pedagogical review, modality-specific assessment is implemented, enrichment gates work, authenticated learner QA and end-to-end production regression pass, and Production is READY on the exact reviewed commit. A READY deployment alone is not completion.
