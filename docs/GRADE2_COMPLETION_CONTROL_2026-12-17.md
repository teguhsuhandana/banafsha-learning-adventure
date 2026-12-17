# Banafsha Grade 2 Completion Control
**Last verified:** 17 December 2026  
**Purpose:** single source of truth for finishing the Grade 2 learning experience without repeating regressions.

## Executive status
- Latest Production deployment: **READY**, commit `043d42dd9a95b53e7754e200fe26e976f83565d4`.
- Question bank: **6,634** active `reviewed_pass`; **268** `duplicate_candidate`; **25** `legacy_mapped_pending_review`.
- Curriculum inventory query returns **61** unique Grade 2 unit records: 31 `school_core`, 23 `enrichment`, and 7 `school_support`. The extra record is `PYP-G2-INQUIRY` (cross-curricular project), which explains part of the earlier 60-vs-61 discrepancy; reconcile whether the prior 60 count excluded this project. Also audit track classification: all six IPAS units currently have `learning_track='enrichment'`, which may hide foundational IPAS from the core path.
- **24 units** had generic learning objectives and generic teaching sequences. They were moved from `ready` to `needs_review`; unit-specific objectives, concepts, teaching sequences and mastery evidence have now been authored in Supabase. A post-write query confirms 0 remaining generic-objective units and all 24 remain `needs_review` pending source validation, examples, misconception review and pedagogical sign-off.
- No claim of full pedagogical approval or child-session acceptance is made.

## 1. Completed and verified
| Work | Result | Evidence |
|---|---|---|
| Repair malformed MCQ choice arrays | 77 safely reconstructable items repaired | Supabase migration `20261217021828_repair_malformed_mcq_options_and_quarantine_ambiguous` |
| Quarantine ambiguous MCQs | 20 records moved to pending review; excluded from active delivery | Same migration; pending-review count now 25 |
| Recheck malformed active options | 0 active MCQs match the malformed-option signature | Post-migration Supabase validation |
| Prior question-bank structural repairs | Mapping, duplicate, placeholder, missing media-reference and answer-key checks recorded as clean in Round 2 report | `docs/QUESTION_BANK_AUDIT_ROUND2_2026-12-17.md` |
| Math L06 route keys | 58/58 recalculated keys matched their stated route | Round 2 audit report |
| Production deployment for PR #23 | READY | Vercel deployment for commit `043d42d` |
| Misleading curriculum status | 24 generic units moved to `needs_review` | Supabase migration `quarantine_generic_grade2_curriculum_units_from_ready` |\n| Unit-specific objectives and sequence draft | 24/24 units now have specific objectives, concepts, teaching sequence and mastery evidence; 0 generic objective templates remain | Supabase migration `author_specific_grade2_objectives_and_sequences_24_units`; post-write validation |

## 2. In progress — must be finished before pedagogical sign-off
| Workstream | Current verified state | Completion requirement |
|---|---|---|
| Unit content authoring | 24/24 units have unit-specific objectives, concepts, teaching sequence and mastery evidence drafts; all remain `needs_review` | Add/verify worked examples, misconceptions and home practice; validate against curriculum sources and inspect each question against objectives; only then sign off |
| Singapore Math enrichment | SGM2-01 through SGM2-05 identified as `enrichment` | Verify app-level placement/prerequisite enforcement; keep enrichment optional and never block school-core progression |
| Full Grade 2 item review | Structural checks are not pedagogical sign-off | Review all active items for factual correctness, age fit, reading load, clarity, visual/audio dependencies, distractors, answer keys, and explanations |
| Question bank integrity | Active bank 6,634; pending 25 | Individually resolve pending records; preserve duplicate archive; rerun all regression queries |
| Curriculum inventory and track mapping | 61 unique units: 31 school_core, 23 enrichment, 7 school_support; PYP-G2-INQUIRY is an additional cross-curricular project; all six IPAS units currently classified as enrichment | Reconcile 60/61 reporting and verify IPAS track classification against intended product progression before changing it |

## 3. Not yet completed
| Workstream | Current state | Required outcome |
|---|---|---|
| Cambridge Listening | 0 active genuine audio-based questions | Audio asset/playback or a controlled adult-read mode with script hidden from the learner; validate playback and response |
| Cambridge Speaking | 91 active phrase-selection items; these are not oral production | Add oral response/recording or a reliable adult-observation rubric; label phrase selection as warm-up only |
| Cambridge Writing | 5 active typed-response questions | Build age-appropriate progression for sentence construction, punctuation, short messages and guided writing; assess typed production; handwriting needs a separate activity/evidence flow |
| Mathematics L06 | 66/100 active | Add 34 varied, valid, Grade 2-appropriate items |
| Mathematics L08 | 80/100 active | Add 20 varied, valid, Grade 2-appropriate items |
| Pendidikan Pancasila B02 | 99/100 active | Add one unique suitable item and rebalance difficulty |
| App-level enrichment gates | Not yet verified | Confirm inaccessible until prerequisite evidence/mastery is met; test direct URL and dashboard paths |
| Authenticated learner QA | Not completed | Run full child-session checks across subjects, units, quiz submission, progress history, translation, media and recovery states |
| End-to-end production regression | Not completed for this final workstream | Test deployed build against production database and verify no runtime errors or broken flows |

## 4. Release blockers and acceptance gates
A unit stays `needs_review` or `in_progress` until all relevant gates pass:
1. Grade 2 learning objective is specific, observable and matched to the unit.
2. Teaching content and worked examples teach the skill before testing it.
3. Every active question is factually correct, unambiguous, age-appropriate and mapped to the correct unit/skill.
4. MCQ choices are distinct and plausible; the answer key exists among choices; explanations teach rather than merely reveal the answer.
5. Required visual/audio assets actually load and are essential to the task; no phantom media instructions.
6. Difficulty is balanced and progressive; challenge tasks do not assume unmastered prerequisite skills.
7. Enrichment is visibly optional and prerequisite-gated; it cannot displace core learning.
8. Response mode matches the skill: listening uses audio, speaking elicits speech, writing elicits writing.
9. Progress, quiz identity, answer persistence and retry/recovery work in an authenticated learner session.
10. Automated regression checks pass and the exact Production commit is READY.

## 5. Regression-prevention protocol
- Do not bulk-promote units to `ready` based on row counts.
- Do not insert generated questions directly into the active bank without validation and review.
- Every data change must have a versioned SQL migration and a before/after verification query.
- Every app change must include typecheck, lint, tests, production build and targeted runtime checks.
- Keep a quarantine path for uncertain items; never silently guess the correct answer or media.
- Re-run the complete invariant suite after every change: unit mapping, skill mapping, duplicate prompts, duplicate choices, answer-key membership, unresolved placeholders, missing media, and grade-level flags.
- Test both normal learner flow and edge cases before calling a task complete.
- Record exact commit, deployment ID/state, migration version, counts and known limitations in this file.

## 6. Final completion definition
The project is complete only when all unit content and active questions have passed pedagogical review, all modality gaps are implemented and tested, all enrichment gates work, the authenticated learner journey passes, all regressions are clean, and Production is READY on the exact reviewed commit. A READY deployment alone is not completion.
