# Banafsha Question Bank Audit — Round 2
**Audit date:** 17 December 2026  
**Scope:** all six subjects and all 60 units represented in `curriculum_question_bank_progress`.  
**Status:** structural gates and targeted semantic repairs completed; full item-by-item pedagogical sign-off is still in progress. No unit is certified `ready`.

## 1. Current inventory

| Subject | Units | Rows in bank | Active reviewed-pass | Duplicate candidates |
|---|---:|---:|---:|---:|
| Bahasa Indonesia | 8 | 942 | 942 | 0 |
| English | 22 | 2,597 | 2,401 | 196 |
| IPAS | 6 | 702 | 702 | 0 |
| Matematika | 14 | 1,538 | 1,479 | 59 |
| Pendidikan Pancasila | 4 | 463 | 445 | 18 |
| Seni & Budaya | 6 | 685 | 685 | 0 |
| **Total** | **60** | **6,927** | **6,654** | **268** |

There are also 5 legacy rows awaiting review. Duplicate candidates are retained for traceability but excluded from the active quiz bank. Active counts are not interchangeable with total row counts.

## 2. Full-bank structural checks

The following checks returned zero after repairs:

- Questions without a curriculum unit.
- Skill-to-unit mapping mismatches.
- Unresolved template placeholders in prompts or explanations.
- Multiple identical choices within a single MCQ.
- MCQs whose answer key is not present in the choices.
- Exact duplicate prompts among active reviewed-pass questions.
- Explicit image instructions without a visual asset.
- Explicit audio/listening instructions without an audio asset.

These checks validate structure and consistency; they do **not** prove every factual statement or pedagogical decision is correct.

## 3. Repairs completed

### English and phonics
- Reassigned 42 CVC decoding/segmentation items from earlier phonics sets to the CVC unit.
- Rewrote nine items in Phonics Set 6 as genuine initial-sound questions.
- Added 200 reviewed-pass phonics questions: 100 for Set 1 and 100 for Set 2. Each set has 40 easy, 40 medium and 20 challenge questions; each includes 10 typed-response items.
- Removed five exact duplicate phonics items from the active bank.
- Repaired five duplicated distractor sets and five unresolved family-explanation placeholders.
- Replaced an invalid `a_p → app` question with a valid initial-sound item.
- Rewrote text-only phonics prompts so they no longer imply that missing audio is present.
- Rewrote three classroom vocabulary items that asked “What is this?” without providing an image or sufficient context.
- Corrected a food/drink question that was filed under the family unit and moved it to the food unit.
- Corrected animal-description grammar and four repeated preposition prompts; added four distinct preposition questions.
- Corrected the English Set 5 active bank to 100 unique questions with 40/40/20 active difficulty distribution.

### Mathematics
- Corrected two wrong answer keys in missing-number arithmetic questions.
- Clarified the fraction comparison by explicitly stating that both wholes are the same size.
- Rewrote ambiguous Singapore-enrichment prompts and two English-only shape prompts into clear Indonesian.
- Rewrote coordinate-route instructions to state that row numbers increase upward.
- Marked 34 near-identical route variants as duplicate candidates.
- Marked 20 repetitive “number after X” questions as duplicate candidates, retaining five representative items.

### IPAS, Pancasila, and Arts
- Rewrote ten awkward weather questions in IPAS with clear, age-appropriate contexts.
- Repaired several Pancasila scenarios and marked 18 repeated opinion-disagreement items as duplicate candidates.
- Corrected a sound question so it refers to a gong rather than thunder.

### Cambridge English strands
- Reclassified three text-visible “Listening” items as Reading/instruction-comprehension items. The Listening unit now has zero active questions until genuine audio-based tasks are built.
- Converted five Cambridge Writing items from answer-selection MCQs into typed-response questions.
- The Speaking unit still has 100 MCQs. These are useful phrase-selection warm-ups, but they do not measure oral production and must not be treated as a completed speaking assessment.

### Learner-reported flags
All nine existing question flags were reviewed. Two arithmetic answer-key errors were corrected; ambiguous English items were rewritten; repeated number-sequence items were removed from the active bank. The repaired flags were cleared so corrected questions can re-enter the pool.

## 4. Remaining unit-level gaps

The active-only readiness view now excludes duplicate candidates and legacy pending rows from unique-question, indicator and difficulty counts.

| Unit | Active / target | Remaining issue |
|---|---:|---|
| Cambridge Listening | 0 / 40 | Needs genuine audio input and listening-response tasks. |
| Cambridge Writing | 5 / 40 | Needs 35 more typed-writing items and a broader writing progression. |
| Mathematics L06 | 66 / 100 | Needs 34 varied items; medium and challenge levels are below target. |
| Mathematics L08 | 80 / 100 | Needs 20 varied items across easy, medium and challenge levels. |
| Pancasila B02 | 99 / 100 | Needs one additional unique item; easy and challenge distribution also needs balancing. |

The English active shortfall is 75 items (Listening 40, Writing 35); Mathematics has a 54-item unit-level shortfall; Pancasila has a one-item shortfall. This is a sum of unit deficits, not a claim that the overall subject totals are below their aggregate targets.

## 5. Modality and curriculum risks still open

- The bank currently contains 6,892 MCQs and 35 short-answer questions. It remains overwhelmingly multiple-choice.
- Listening needs actual audio playback or a deliberately designed adult-read protocol that hides the script from the learner.
- Speaking needs oral production or recording; selecting a phrase from four options is only a preparatory activity.
- Writing needs more typed production and, if handwriting is an objective, a separate handwriting evidence/activity flow.
- Visuals should be attached only when the task depends on visual evidence. The current explicit “look at picture/diagram” scan found no missing visual references, but this does not mean every unit has adequate visual pedagogy.

## 6. Release and sign-off rule

All 60 units remain `in_progress`. A unit must not be labelled `ready` merely because it reaches a row-count target. Readiness must be based on active unique questions, mapped indicators, balanced difficulty, answer-key validity, age-appropriate wording, and the response modality required by the skill.

**Next audit phase:** review the remaining active questions in batches, prioritize the five underfilled units above, then expand modality coverage and perform authenticated learner-session testing before any unit is signed off.


## 7. Additional Mathematics L06 verification
- All 58 coordinate-route items were recalculated from their stated starting coordinates and movement instructions; **58/58 answer keys matched**.
- Three spatial-position scenarios were rewritten because the reference objects were unnatural or incomplete (object inside a table, shoes outside a table, and an object “between a table”). They now use a box or two tables as clear reference objects.
