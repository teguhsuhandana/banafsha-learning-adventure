# BANAFSHA audit remediation — 17 December 2026

## Applied to the connected Supabase production database

- Quiz attempts are created on the learner's first answer, updated with the final score, and scoped to the owning parent/student.
- Question results now carry the attempt ID and selected/correct answer fields.
- Per-question response evidence supports a nullable curated question reference and stores the question prompt for generated items.
- Historical result recovery linked 542 of 543 existing results to 44 attempts using exact student/subject/time-window/question-count/correct-count matches. One unmatched result remains preserved and unlinked.
- Exact duplicate question clones were not deleted: 187 rows are retained as `duplicate_candidate` and linked through `duplicate_of`; 5,471 questions remain `reviewed_pass`.
- All 5,645 question rows now have a valid curriculum unit link.
- Two missing question-bank target rows were added for existing English curriculum units.
- Five integrated mathematics legacy items were mapped to the units matching their content.
- Thirteen reviewed challenge items were added to complete the two near-ready Grade 2 Pancasila units.
- Foreign-key indexes and material-alignment RLS policy were optimized; the duplicate question-results attempt index was removed.
- Authenticated SQL grants and parent/student/attempt ownership checks were added for quiz evidence writes.

## Current measured state

- 5,658 total question rows.
- 5,471 playable `reviewed_pass` questions.
- 187 preserved `duplicate_candidate` rows.
- 0 questions without a curriculum unit; 0 invalid unit references.
- 58 tracked units: 43 ready, 15 in progress.
- 44 historical quiz attempts; 542 linked results and one preserved unmatched result.
- The current application does not write to `study_sessions`; history is sourced from `quiz_attempts` and `question_results`.

## Outstanding items

- Fifteen units still do not meet the configured 100-reviewed-question target. Their status remains `in_progress`; no target was lowered to create a false ready status.
- Supabase Auth leaked-password protection remains disabled and must be enabled in the Auth security settings.
- End-to-end UI testing with a real parent/child browser session is still required after the Production deployment.
