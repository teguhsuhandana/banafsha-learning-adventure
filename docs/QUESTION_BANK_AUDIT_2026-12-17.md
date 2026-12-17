# Banafsha Question Bank Audit — 2026-12-17

## Scope and status

This is the first database/structure audit pass, not a declaration that all 6,723 items have completed human semantic review. It records the Production snapshot, deterministic repairs already applied, and the remaining work needed before any unit can be signed off as ready.

Database project: `ogimjpvdwfnmwxwtrvbr`  
Repository: `teguhsuhandana/banafsha-learning-adventure`  
Audit date: 2026-12-17

## Production inventory

| Subject | Total rows | reviewed_pass | duplicate_candidate | legacy_mapped_pending_review |
|---|---:|---:|---:|---:|
| Bahasa Indonesia | 942 | 942 | 0 | 0 |
| English | 2,393 | 2,206 | 187 | 0 |
| IPAS | 702 | 702 | 0 | 0 |
| Matematika | 1,538 | 1,533 | 0 | 5 |
| Pendidikan Pancasila | 463 | 463 | 0 | 0 |
| Seni & Budaya | 685 | 685 | 0 | 0 |
| **Total** | **6,723** | **6,531** | **187** | **5** |

There are 61 curriculum units. Sixty are question-bank units with explicit targets. `PYP-G2-INQUIRY` is intentionally not a quiz-bank target: it is a transdisciplinary inquiry/project unit and should be assessed through project evidence, reflection and learner action rather than forced into MCQ volume.

## Deterministic defects repaired in Production

1. **Skill/unit alignment:** the initial scan found 252 question-to-skill/unit mismatches. The repair moved the misfiled Phonics items to their skill-matching units, corrected copied English skill IDs for Lessons 6, 8 and 9, aligned Cambridge Use of English items to the Cambridge strand, moved one MCQ grammar item out of Speaking, and corrected five broad mathematics skill tags to the unit-specific outcomes.
2. **Unmapped rows:** five legacy Mathematics items had no curriculum unit. They are now mapped to the Singapore enrichment unit `SGM2-02`, but remain `legacy_mapped_pending_review` and are not promoted into the playable approved bank.
3. **Misleading media wording:** fifteen English prompts were rewritten so a child is not asked to “look at” a non-existent image or “picture clue” when the complete information is actually textual. A true missing-picture clue was converted to a text-only phonics task rather than pretending an image exists.
4. **Cambridge strand coverage:** explicit targets were added for Listening and Writing, and Speaking was moved back to in-progress because a multiple-choice bank alone does not demonstrate speaking performance.
5. **Readiness gate:** all 60 question-bank targets are currently `in_progress`. The progress view now requires explicit target sign-off, unique prompts, approved volume, indicator coverage, difficulty quotas and zero flagged items before it can return `ready`. A previous numeric count is no longer sufficient to claim content quality.

Post-repair database checks: **0 questions without a curriculum unit** and **0 remaining skill/unit mismatches**.

## Repetition and diversity risk

A normalized prompt-pattern scan (common learner names and numbers normalized) flags **214 template families containing 2,391 question rows** at five or more items per family:

| Subject | Families | Questions in these families | Largest family |
|---|---:|---:|---:|
| Bahasa Indonesia | 32 | 320 | 10 |
| English | 23 | 222 | 10 |
| IPAS | 37 | 370 | 10 |
| Matematika | 53 | 789 | 50 |
| Pendidikan Pancasila | 20 | 200 | 10 |
| Seni & Budaya | 49 | 490 | 10 |

This is a **diversity-risk heuristic**, not an automatic duplicate verdict. In Mathematics, changing numerical parameters can be useful fluency practice, but the same stem should not dominate a unit and the representation should rotate (concrete, visual, symbolic, story/problem-solving). In the other subjects, changing only the learner's name or serial number does not create a meaningfully new learning task. Those families need item-level review and, where appropriate, replacement with genuinely different contexts, stimuli, cognitive operations and response modes.

The 187 `duplicate_candidate` English rows remain excluded from the approved count; they have not been deleted.

## Curriculum and assessment findings

### English
The Cambridge Primary English as a Second Language framework uses five strands: Reading, Writing, Use of English, Listening and Speaking. The current Cambridge bank has 165 Reading items, 162 Use of English items, 100 Speaking-labelled items, only 3 Listening items and 5 Writing items. The 100 Speaking-labelled items are multiple-choice, so they do not provide evidence of actual oral production. Listening needs real audio input and a listening response; Writing needs supported production tasks; Speaking needs an oral task/recording or instructor-observed completion. The school-book English pathway must remain distinct from the Cambridge enrichment pathway.

### Mathematics
The Product Master NANAF specification records the Grade 2 Indonesian core as numbers to 100, addition/subtraction within 20 using concrete supports, simple fractions, patterns, measurement, geometry and data. It explicitly places regrouping/column algorithms in Grade 3 or gated enrichment. The five legacy regrouping items therefore remain pending in the enrichment track and must not be mixed into the Grade 2 core path without a readiness gate.

### IPAS
The official Fase A CP expects an inquiry process: observe, ask questions, reason/propose ideas, investigate, communicate, conclude, reflect and apply. A bank dominated by MCQ cannot be the only evidence for these competencies; units need observation, simple investigation, explanation and communication tasks.

### Bahasa Indonesia
Fase A CP includes listening, reading/viewing, speaking/presenting and beginning writing, with familiar topics, oral communication, multimodal texts and vocabulary growth. Item review must therefore check oral/listening opportunities, readable text length, vocabulary familiarity, visual support where it is part of the stimulus, and actual communication—not just answer selection.

### Pendidikan Pancasila and Seni & Budaya
Review must distinguish factual recognition from application, values-in-context, collaboration, creative making and reflection. Art items should assess observing, choosing materials, creating and explaining work—not only naming shapes or colours. Pancasila items should use age-appropriate, non-leading scenarios and allow more than rote recall.

### Cross-curricular inquiry
The PYP inquiry unit remains a project/activity pathway, not a question-count target. Its evidence should include inquiry questions, process, collaboration, reflection and an authentic action/product.

## Audit rubric for every item and every unit

Each item must be checked for:
- factual/content correctness and a single defensible answer;
- age-appropriate language, reading load and vocabulary;
- clear, self-contained instruction with no missing stimulus;
- alignment to the unit outcome, skill, prerequisite and intended cognitive demand;
- answer key correctness and distractors that are plausible but not ambiguous;
- explanation that teaches the underlying concept and does not merely restate the answer;
- image/audio integrity (present, readable/audible, referenced, relevant, accessible);
- meaningful variation of context, representation and response mode;
- cultural safety, inclusivity and absence of misleading assumptions;
- correct difficulty label and balanced coverage across unit indicators.

## Remaining work — not yet signed off

- Complete semantic review of all 6,723 records, in controlled batches, with findings recorded per question ID.
- Review every unit's outcomes, prerequisite progression, source provenance and age/grade boundary.
- Classify the 214 repetition families: retain purposeful parameterized practice, rewrite weak variants, or mark true duplicates.
- Rebuild underdeveloped Cambridge Listening, Speaking and Writing assessments with authentic response modes.
- Refill Phonics U02 and U03 after incorrect mappings were removed; do not put wrong-skill items back merely to meet the numeric target.
- Review all media assets and all audio prompts against the actual asset, not just the presence of a non-null field.
- Only set a target back to `ready` after item-level review and unit-level sign-off.

## External standards consulted

- Cambridge Primary English as a Second Language (0057): five strands and CEFR-linked progression.
- Singapore MOE Primary Mathematics Syllabus (updated October 2025): Number and Algebra, Measurement and Geometry, Statistics, with reasoning, communication, application and problem solving.
- Indonesian CP Fase A for IPAS and Bahasa Indonesia.
- International Baccalaureate Primary Years Programme: inquiry-based, transdisciplinary learning with reflection and action.

This report intentionally distinguishes deterministic database repair from semantic review. No statement here should be read as a claim that all items have already passed the complete audit.
