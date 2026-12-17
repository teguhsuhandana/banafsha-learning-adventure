# Banafsha Grade 2 Completion Control
**Last verified:** 17 December 2026  
**Production:** commit `d833fa4fa58ebd7f40e6d4490dd8ea842308d05a` — READY (`dpl_5ArbUsKHMqSPJzin9V6ALjqBnZeo`)  
**Latest reviewed database state:** 17 December 2026

## Executive status
- Current database totals: **6,886 reviewed_pass**, **268 duplicate_candidate**, **0 legacy_mapped_pending_review** = **7,154 questions**.
- All 7,154 rows have non-null `curriculum_unit_id`. Among reviewed_pass, 6,808 use `mapped` and 78 use `generated_from`; both are linked relations.
- Reviewed MCQ integrity audit: zero non-array options, zero answer keys absent from options, zero duplicate options. 61 reviewed MCQs have three options; this is not inherently invalid.
- 20 quarantined Cambridge/phonics rows had their option arrays structurally repaired. Eleven phonics items were then re-mapped to the correct phonics skills/units and promoted after review; five MTH-07 borrowing-subtraction items were also reviewed and promoted.
- Cambridge: Listening **30 reviewed_pass** (browser speech-synthesis TTS); Writing **40 reviewed_pass** (short typed responses); Speaking **71 reviewed_pass, 0 pending**. A voluntary, ungraded speaking-capture flow is in Production: browser TTS sample, browser speech recognition, transcript persistence and formative feedback. Runtime error query for the latest Production deployment returned no errors in the last 30 minutes; authenticated microphone/transcript QA remains outstanding.
- Math L06 / `MTH-GEO-03`: **100 reviewed_pass + 34 duplicate_candidate**. Fifteen weak repeated position-recall items were rewritten; 32 new curated items were added.
- Math L08 / `MTH-NUM-07`: **100 reviewed_pass + 20 duplicate_candidate**. Five older items were diversified, 20 explanations/indicators were made specific, and 75 new curated items were added.
- Pancasila B02 / `PPK-2`: **100 reviewed_pass + 18 duplicate_candidate**.
- Curriculum inventory: **61 Grade 2 units — 61 ready, 0 needs_review**. All 61 have source URLs and source-basis statements. The 24 previously pending units were reviewed against 2025 national CP Fase A or explicitly labelled PYP enrichment; they were promoted only after checking objectives, concepts, sequence, examples, practice, misconceptions, home activities, mastery evidence and mapped reviewed questions.
- The six Grade 2 IPAS units are explicitly enrichment, not official national IPAS Fase A. The 2025 national IPAS guide found covers Fase B/C.
- `PYP-G2-INQUIRY` intentionally has no single primary skill; it is a transdisciplinary project, not a missing skill mapping.
- Duplicate audit: all 268 duplicate candidates reference an existing target; 196 have exact prompt matches. Remaining pairs need semantic review.
- Authenticated learner E2E QA has not been completed.

## 1. Completed and verified
| Work | Result | Evidence |
|---|---|---|
| Structural MCQ repair | 77 reconstructable items repaired; 20 ambiguous items quarantined | Migration `20261217021828_repair_malformed_mcq_options_and_quarantine_ambiguous` |
| Reviewed MCQ invariants | No malformed option arrays, missing answer membership, or duplicate choices | Global SQL audit, 17 Dec 2026 |
| Cambridge Listening | 30 TTS listening items | Migration `20261217041000_seed_cambridge_grade2_tts_listening_practice_30` |
| Cambridge Writing | 40 short typed-response items | Migration `20261217042000_expand_cambridge_grade2_typed_writing_to_40` |
| Cambridge mapping | 30 Listening + 40 Writing mapped to canonical units | Migration `20261217120000_link_cambridge_listening_writing_questions_to_units` |
| Unit learning supports | All support fields populated for 24 units; source provenance now attached | Migrations `20261217040000_complete_grade2_unit_examples_misconceptions_home_practice`, `20261217180000_attach_2025_phase_a_sources_to_grade2_units` |
| Enrichment prerequisite gate | Direct skill URL and unit launch enforce prerequisite mastery | PR #28; CI passed |
| L06 item rewrite | 15 items rewritten and returned to reviewed_pass | Migration `20261217150000_rewrite_grade2_math_l06_position_reasoning_items` |
| L06 directional reference correction | Map-relative reference corrected for item 017 | Migration `20261217151000_correct_grade2_math_l06_relative_direction_reference` |
| L08 quality improvement | 5 items diversified; 20 explanations and indicators made specific | Migration `20261217152000_improve_grade2_math_l08_question_variety_and_explanations` |
| L06 curated bank expansion | 32 new spatial reasoning items; L06 reaches 100 reviewed_pass | Migration `20261217161000_seed_32_curated_grade2_math_l06_questions` |
| L08 curated bank expansion | 75 new number-sense items; L08 reaches 100 reviewed_pass | Migration `20261217160000_seed_75_curated_grade2_math_l08_questions` |
| Grade 2 source mapping | 24 units linked to 2025 CP Fase A references or explicitly labelled PYP enrichment | Migration `20261217180000_attach_2025_phase_a_sources_to_grade2_units`; see `docs/GRADE2_CURRICULUM_SOURCE_ALIGNMENT_2026-12-17.md` |
| MTH-07 borrowing subtraction review | 5 items checked and promoted to reviewed_pass | Migration `20261217181000_review_grade2_mth07_borrowing_subtraction_items` |
| Phonics alignment | 6 initial/final sound items moved to Phonics 6; 3 CVC vowel-substitution items moved to Phonics 5; 11 items reviewed and promoted | Migration `20261217182000_align_grade2_phonics_question_skills` |
| Speaking capture | Ungraded voice practice, transcript persistence and parent-owned RLS update are in Production | Migration `20261217170000_add_ungraded_speaking_capture_to_question_results`; PR #37; Production deployment `dpl_5ArbUsKHMqSPJzin9V6ALjqBnZeo` |
| Cambridge Speaking final review | Nine items refined with plausible distractors, promoted; three answer-key string mismatches corrected; 71/71 reviewed, zero invalid answer memberships | Migrations `20261217183000_review_nine_cambridge_speaking_items_with_spoken_practice`, `20261217184000_correct_three_cambridge_speaking_answer_keys` |
| English source provenance | Cambridge Primary ESL 0057 sources attached to six phonics units and family-introduction unit | Migration `20261217185000_attach_cambridge_esl_sources_to_ready_grade2_english_units` |
| Curriculum unit sign-off | 24 previously pending units source-validated and promoted; all 61 Grade 2 units are now ready | Migration `20261217190000_finalize_24_grade2_units_after_source_and_content_review` |\n| Quarantined options repair | 20 option arrays reconstructed; answer membership verified | Migration `20261217140000_repair_options_for_quarantined_grade2_cambridge_and_phonics_items` |

## 2. Remaining work
| Workstream | Current state | Required action |
|---|---|---|
| Math L06 | 100 reviewed_pass, 34 duplicate_candidate | Audit breadth and age fit; review semantic duplicate candidates |
| Math L08 | 100 reviewed_pass, 20 duplicate_candidate | Audit breadth and transfer; review semantic duplicate candidates |
| Pancasila B02 | 100 reviewed_pass, 18 duplicate_candidate | Audit content coverage, distractors and scenario reasoning |
| Cambridge Speaking | Production implementation READY | Test microphone permission, transcript persistence, recap and unsupported-browser fallback on an authenticated learner session |
| Pending questions | 0 pending | Continue regression checks; do not promote duplicate candidates without content review |
| Duplicate candidates | 268; 196 exact prompt matches | Review semantic pairs and preserve audit trail |
| 24 curriculum units | 24 `needs_review`, source URLs attached | Verify exact Yudhistira editions/pages; review all examples, misconceptions, home activities and mapped questions |
| Annalisa source | Not found in Library or available Gmail search | User must upload the distinct Annalisa document/email attachment if it is a required source |
| Curriculum inventory | 61 units | Complete cross-subject progression and final pedagogical sign-off |
| Authenticated QA | Not completed | Test profile ownership, lesson, quiz, TTS, speech capture, typed response, result persistence, history, retry and recovery in a legitimate learner session |
| Production E2E | Not completed | Test full learner journey against the exact final deployment |

## 3. Release gates
Do not claim 100% until all conditions pass:
1. Every unit has observable objectives, accurate source basis and age-appropriate teaching content.
2. Worked examples teach the skill before assessment.
3. Active questions have verified answers, distinct plausible distractors, explanation, correct unit mapping and adequate cognitive/format variety.
4. Pending and duplicate-candidate records are excluded from learner delivery.
5. Listening presents audible input; Speaking elicits and stores spoken output; Writing elicits written output.
6. Enrichment prerequisites work without blocking school-core learning.
7. Authenticated learner progress, identity, persistence, history, retry and recovery pass.
8. TypeScript, unit tests, production build and targeted E2E tests pass.
9. Production is READY on the exact reviewed commit.

## 4. Regression prevention
- Never bulk-promote content based on counts.
- Every data change requires a versioned migration and before/after verification.
- Every application change requires typecheck, unit tests, production build and relevant E2E checks.
- Preserve uncertain items in quarantine; never guess an answer key, source or curriculum mapping.
- Re-run mapping, duplicate, answer-membership, malformed-MCQ, modality, age/grade and quality-status invariants.
- Record commit, migration, deployment, verified counts and known limitations.

**Completion definition:** Banafsha is 100% only after content and question-bank pedagogical review, modality-specific assessments, prerequisite gates, authenticated learner QA and full production regression all pass. Production READY alone is not completion.
