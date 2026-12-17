# Saffy — Development Log

A running record of Saffy's development progress and next steps.

---

## 17 August 2026 — Day 1

### Completed

- Set up the Saffy development environment.
- Created the Saffy mobile app using:
  - TypeScript
  - React Native
  - Expo
  - Expo Router
- Successfully launched Saffy on a physical iPhone using Expo Go.
- Replaced the default Expo screen with Saffy's Home screen.
- Built the initial Home/Dashboard:
  - "Time to learn!"
  - "Your topics will live here."
  - `+` button
- Created the Create Topic screen.
- Added working navigation:
  - Home → Create Topic
  - Create Topic → Home
- Added a Back button.

### Current App Flow

Home  
↓  
Create Topic  
↓  
Back to Home

### Current Screens

- `index.tsx` — Home
- `create-topic.tsx` — Create Topic

### Next

Build the Create Topic functionality:

1. Add topic name input.
2. Add Create Topic button.
3. Create Add Content screen.
4. Pass the new topic into the Add Content flow.

### Core Build Priority

Home → Create Topic → Add Content → Topic Summary → Recall → Feedback → Results → Test Again

Authentication, Supabase and cloud persistence come after the core learning loop is working.

---git --version

## 18 August 2026 — Day 2

### Completed

- Built Create Topic functionality.
- Added topic name input.
- Created Add Content screen.
- Added Question and Answer inputs.
- Added multiple prompt entry.
- Cursor now returns to the Question field after adding a prompt.
- Disabled autocorrect and automatic capitalisation for learning inputs.
- Added numbered prompt list.
- Added scrollable prompt list.
- Added minimum requirement of 10 prompts before Done is enabled.
- Added local prompt persistence using AsyncStorage.
- Added edit functionality:
  - Edit loads an existing prompt back into the fields.
  - Add button changes to Update.
  - Updated prompt stays in the same position.
  - Changes save locally.
- Created Topic Summary screen.
- Added scrollable Question / Answer table.
- Added Edit option from Topic Summary.
- Restored stable Home → Create Topic → Add Content → Topic Summary flow after fixing an accidental file overwrite.

### Current App Flow

Home  
↓  
Create Topic  
↓  
Add Content  
↓  
Add / Edit prompts  
↓  
Done after minimum 10 prompts  
↓  
Topic Summary

### Current Persistence

- Prompt lists are saved locally on the device using AsyncStorage.
- Saved prompts reload when returning to the same topic.
- User accounts and cloud persistence are not yet implemented.

### Next

1. Add Save Topic functionality.
2. Saved topic should appear on the Home dashboard.
3. Make saved topics reopenable from Home.
4. Then begin the Recall flow.

### Stable Checkpoint

The current build has a working topic creation and content-entry flow with local persistence and editing.

---

## 19 August 2026 — Lesson Answer Checking & Accepted Answers

### Completed

- Continued development of the lesson experience.
- Added automatic marking of submitted answers as correct or incorrect.
- Skipped answers are automatically marked as incorrect.
- Added immediate visual feedback after each answer:
  - ✓ Correct
  - ✕ Incorrect
  - Incorrect answers display the correct answer.
- Added a short pause after feedback before moving to the next prompt.
- Added confirmation when a user attempts to quit a lesson:
  - Keep Learning
  - Quit Lesson
- Lesson questions continue to appear in a random order.
- Keyboard automatically focuses when the next question appears.

### Flexible Answer Matching

Identified during real-world testing that strict exact matching was too restrictive.

Example:

- Question: `épingle`
- Stored answer: `a pin`
- User answer: `pin`

This should be considered correct even though it is not an exact string match.

Implemented answer normalisation so Saffy now:

- Ignores capitalisation.
- Ignores leading/trailing whitespace.
- Normalises multiple spaces.
- Ignores leading English articles:
  - `a`
  - `an`
  - `the`

Examples:

- `a pin` / `pin` → correct
- `a wart` / `wart` → correct
- `the book` / `book` → correct
- `Book` / `book` → correct

French articles are deliberately NOT removed because grammatical gender may be part of what the learner needs to recall.

### "Also Accept" Answers

Added optional alternative accepted answers to prompts.

Example:

- Question: `épais`
- Answer: `thick`
- Also accept: `dense, heavy`

Prompt data structure now supports:

```ts
{
  question: string;
  answer: string;
  acceptedAnswers: string[];
}

## 20 August 2026 — Results, Persistent Learning State & Targeted Lessons

### Completed

- Built the first Results screen.
- Lesson now automatically navigates to Results after the final prompt.
- Results displays:
  - Overall score.
  - Correct and incorrect answers.
  - Skipped answers.
  - Correct answer beneath incorrect/skipped responses.
- Automatically separates lesson results based on performance:
  - Incorrect / skipped → Review.
  - Correct → previously Recall, now renamed Banked.

### Results UX

Updated Results to better support larger lessons.

- Reworked Results to more closely match the original Saffy wireframe.
- Added compact Question / Your Answer layout.
- Added score prominently near the top.
- Added expandable sections:
  - Your Answers
  - Review
  - Banked / previously Recall
- All expandable sections start collapsed.
- This prevents very large lessons (e.g. 100 prompts) from creating an excessively long initial Results screen.
- Review and Banked sections display the actual prompt questions rather than only a count.

### Persistent Learning State

Added local persistence for lesson outcomes using AsyncStorage.

Saffy currently saves:

- Latest Review pile.
- Latest stronger-memory pile.
- Latest lesson results.
- Timestamp of the most recently completed lesson.

Current storage is topic-based and local to the device.

This is an interim MVP architecture and is expected to evolve into persistent per-prompt learning state.

### Lesson Preview Improvements

Updated Lesson Preview so that:

- Prompt list is expandable and collapsed by default.
- Edit sits directly beneath the Prompts section.
- Tapping Edit automatically expands the prompt list.
- Review and stronger-memory counts are displayed after the first completed lesson.
- Latest lesson timestamp can be displayed.
- Review and stronger-memory cards are tappable.
- Tapping a pile opens a modal preview showing the prompts inside it.
- Each modal includes a button to start a lesson using only that pile.
- Existing lesson logic is reused for targeted lessons.

Known UI polish item:
- Review/Banked modal close animation can appear slightly glitchy.
- Lesson Preview currently feels slightly compressed vertically around the learning-state controls.
- Both are deferred until the dedicated UI polish pass.

### Targeted Follow-up Lessons

Saffy can now run:

Full Topic Lesson
→ Results
→ Review / Banked classification
→ Exit Classroom
→ Reopen Topic
→ Preview Review or Banked pile
→ Start targeted lesson using only that pile

This is the first functioning adaptive follow-up loop.

### Answer Matching

Current deterministic answer matching supports:

- Primary answer.
- User-defined "Also accept" alternatives.
- Case-insensitive matching.
- Leading/trailing whitespace removal.
- Repeated-space normalisation.
- Ignoring leading English articles:
  - a
  - an
  - the
- French articles are deliberately preserved.

Skipped answers remain incorrect.

### Learning Model Discussion

Revisited the proposed rule that a Review prompt would require four spaced correct answers before moving to the stronger-memory pile.

Decision: do not implement this arbitrary threshold yet.

Research into Anki / FSRS highlighted a stronger model:

- Memory strength is continuous rather than based on a fixed number of successes.
- Successful retrieval after meaningful time has passed increases memory stability.
- Forgetting decreases stability and increases difficulty.
- The scheduler determines when a prompt should next be reviewed based on estimated retrievability.

FSRS is now being seriously considered for the Saffy MVP rather than introducing a temporary custom 4-success algorithm.

Potential mapping discussed:

Wrong / Skip
→ FSRS "Again"

Correct
→ FSRS "Good"

Saffy would handle the scheduling automatically rather than asking users to self-grade recall.

### Terminology

Changed the proposed stronger-memory pile terminology:

Review → Banked

Reason:
"Recall" was too similar to "Review" and felt technical.

"Banked" supports Saffy's Memory Bank metaphor and communicates that knowledge has been successfully retained without implying permanent mastery.

Potential progress language:

Review
→ "Depositing"
→ Banked

"Depositing" would describe memory strengthening within Review and would NOT become a third pile.

A Banked prompt that is subsequently answered incorrectly or skipped should move back to Review.

### Future Recall Modes

Logged as Post-MVP / Roadmap:

- Multiple choice.
- Self-assessed recall.
- AI-evaluated free-text recall.
- AI-evaluated spoken/voice recall.

This is particularly relevant for learners such as medical students who need to recall larger conceptual answers that are unsuitable for strict typed matching.

### Next Development Decision

Before further learning-engine development:

1. Define how Saffy should use FSRS.
2. Decide what user-facing "Banked" means when memory strength is continuous.
3. Decide how scheduled vs voluntary practice affects memory state.
4. Decide how much memory-strength information should be exposed visually.
5. Define the persistent per-prompt data model.
6. Only then implement the scheduler.

No FSRS implementation has been started yet.

### Current Core Flow

Home
→ Create Topic
→ Add minimum 10 prompts
→ Lesson Preview
→ Edit / Also Accept
→ Full Lesson
→ 3-2-1 countdown
→ Randomised typed recall
→ Immediate feedback
→ Results
→ Review / Banked classification
→ Persistent learning state
→ Reopen Topic
→ Preview pile
→ Targeted follow-up lesson

### Current Status

The first end-to-end adaptive Saffy learning loop is now functional locally.

The next major architectural milestone is replacing simple latest-result pile logic with a persistent per-prompt memory model, potentially powered by FSRS.


## 13 September 2026 – FSRS Scheduling & Due Memory Detection

### Completed

- Integrated `ts-fsrs` into the lesson flow so each answered memory updates its individual FSRS card.
- Mapped Saffy lesson results to FSRS:
  - Correct → `Rating.Good`
  - Incorrect → `Rating.Again`
  - Skipped → `Rating.Again`
- Tested FSRS scheduling using real lesson results.
- Confirmed the default FSRS short-term learning behaviour was scheduling:
  - Incorrect memories approximately 1 minute later.
  - Correct memories approximately 10 minutes later.
- Disabled FSRS short-term learning/relearning for the MVP using:
  ```ts
  const scheduler = fsrs({
    enable_short_term: false,
  });


  ## 4 October 2026

### Memory-state migration and Results update

- Replaced the legacy Review / Recall pile model with the current
  Seeded / Depositing / Banked memory-state model.
- Topic Summary now shows the current number of prompts that are:
  - Seeded
  - Depositing
  - Banked
- Prompts can be viewed within their current memory-state groups.
- Results is now lesson-specific and shows:
  - lesson score
  - correct / incorrect / skipped totals
  - current memory states of the prompts tested
  - memory-state changes caused by the lesson
  - individual answer review
- Memory Changes is displayed before Your Answers.
- Lesson results now capture memory state before and after each retrieval.
- Fixed a persistence bug where Topic Summary was passing reduced prompt
  objects into lessons without their stable IDs and FSRS cards.
- Full prompt identity and FSRS data are now preserved through
  Topic Summary → Lesson → persistence.
- Existing FSRS cards, due dates and prompt IDs are preserved.
- Correct answers continue to map to FSRS Good.
- Incorrect and skipped answers continue to map to FSRS Again.
- No Depositing → Banked threshold has been implemented; this remains OPEN.
- Tested successfully in Expo with an existing French Vocabulary topic.
- Confirmed that memory-state changes persist correctly after completing
  a lesson and returning to Topic Summary.


## 22 October 2026 — Decision 066 UI simplification and lesson restart fix

### Completed

- Removed learner-facing Seeded / Depositing / Banked state presentation from
  Topic Summary and Results in line with Decision 066.
- Kept the lesson score, answer breakdown and answer review intact while
  removing the legacy memory-state summaries and memory-change rollups from the
  learner-facing interface.
- Fixed the lesson restart bug by starting each lesson with a fresh
  `lessonSessionId`, which forces a clean remount of the lesson screen before a
  new lesson begins.
- Verified the reset behaviour: a restarted lesson now begins at question 1 with
  an empty answer field and no visible previous feedback or correction state.
- Confirmed this preserves the underlying topic data, prompt IDs, FSRS cards,
  due dates, review history, and the existing Good / Again mapping without
  altering scheduling behaviour.

### Scope

- Product-spec alignment for the current MVP: learners see lesson performance and
  upcoming review guidance rather than a visible memory-state ladder.
- Lesson restart fix is intentionally limited to lesson-local UI state; no
  learning data, scheduler logic or memory history is reset.


## 3 December 2026 — Decision 066 audit and memoryState freeze

### Completed

- Audited the codebase and documentation against Decision 066. No learner-facing
  Seeded / Depositing / Banked references remained in the UI.
- Froze the legacy `memoryState` field in line with Decision 067:
  - Lessons no longer update `memoryState`; existing stored values are left
    untouched.
  - Removed the memory-state transition logic from the lesson screen.
  - Lesson answer records no longer capture memory state before/after.
  - New prompts are still created as `seeded` only to keep the stored shape
    consistent.
- Removed unused memory-state, pile and modal styles left over in Topic Summary
  and Results.
- Retired the Depositing → Banked threshold (previously OPEN).
- Marked Decisions 039–042, 044, 047, 064 and 065 as superseded or partly
  superseded by 066/067 in the Decision Log.
- Updated AGENTS.md so agent guidance no longer describes a user-facing memory
  lifecycle.

### Unchanged

- FSRS cards, due dates, prompt IDs and the Good / Again mapping.
- Older `topic-last-results` entries may still contain memoryStateBefore/After;
  these are ignored.


## 9 December 2026 — Expo SDK 58 upgrade

### Completed

- Upgraded Expo from SDK 57 (57.0.22) to SDK 58 (58.1.2):
  - React Native 0.86.3 → 0.88.2
  - React 19.2.3 → 19.3.0
  - Expo packages, Expo Router and React Native libraries aligned with
    `npx expo install --fix`.
- Regenerated `package-lock.json`; the old lockfile pinned Expo Router 57's
  `@expo/ui`, which blocked installation.
- Updated `TextInput` refs in Lesson and Add Content to `TextInputInstance`
  for React Native's strict TypeScript API.
- Fixed type errors in the template `IconSymbol` components.
- Updated the AGENTS.md Expo docs link to v58.
- Fixed a navigation regression caused by Expo Router 58: tab layouts now
  redirect away from any focused screen that is not a declared tab, so tapping a
  topic bounced straight back to Home.
  - Moved Topic Summary, Lesson, Results, Create Topic and Add Content from
    `app/(tabs)/` into the root Stack (`app/`). URLs are unchanged.
  - Lesson disables swipe-back so leaving still goes through the Quit Lesson
    confirmation.
  - Results "Exit Classroom" now uses `router.dismissTo('/')` to return to the
    existing Home screen rather than stacking a new one.

### Checks

- `expo-doctor`: 20/20 checks passed.
- TypeScript: 0 errors. Lint: passed.
- iOS bundle export: succeeded.

### Still to test

- Running on a physical iPhone requires the SDK 58 version of Expo Go.


## 9 December 2026 — Two-way topics (Decisions 068–073)

### Completed

- Create Topic: learners choose One way or Both ways; two-way topics can
  optionally name each side (e.g. French / English).
- Topic settings are stored under `topic-settings-${topicName}`
  (`twoWay`, `questionSideName`, `answerSideName`). Topics without settings
  are one-way, so existing topics are unchanged.
- Prompts gain two optional fields:
  - `reverseFsrsCard`: separate FSRS card for the answer → question direction.
  - `questionAcceptedAnswers`: alternatives when the question side is expected.
  The existing `fsrsCard` remains the forward direction and is untouched.
- Add Content: two-way topics show a second "Also accept" field and create a
  reverse card for each new prompt.
- Lesson Preview:
  - two-way topics show one section per direction with its own due count and
    Start Full Lesson button;
  - Edit mode can switch one-way/two-way and rename sides, and edit question-side
    alternatives. Turning two-way on creates missing reverse cards (due now);
    turning it off keeps reverse cards and their history.
  - Prompts are now reloaded from storage whenever the screen is shown, so a
    lesson started after quitting another never schedules from stale FSRS cards.
- Lesson: shows, checks and schedules according to direction, updating only
  that direction's FSRS card.
- Results: shows the direction label for two-way lessons.
- Fixed: new topics were never added to `saved-topics` (regression since
  19 August), so they did not appear on Home. Topics are now added when Done is
  tapped on Add Content.

### Checks

- TypeScript: 0 errors. Lint: passed. iOS bundle export: succeeded.

### Still OPEN

- Which direction Saffy recommends when both have due memories.
- Lesson size and due-memory selection (lessons remain Full Lessons).


## 13 December 2026 — Step-by-step topic creation (Decisions 074, 075, 078)

### Completed

- Recorded Decisions 076 (lesson selection) and 077 (early reviews); removed
  the corresponding OPEN markers from the Product Spec and AGENTS.md.
- Topic creation is now step-by-step:
  - Create Topic: name only. Blocks names already used by a stored topic,
    ignoring case; names are trimmed.
  - New Topic Direction screen (`app/topic-direction.tsx`): "Test in both
    directions?" Yes/No with a French example, optional side names and a live
    "You'll be tested" preview if Yes, and a Continue button.
  - Add Prompts: labels read "Question (French)" / "Answer (English)".
- New `AlsoAcceptField` component: "Also accept" fields are collapsed behind a
  "+ Also accept" link and show a count when alternatives exist. Used in Add
  Prompts and Lesson Preview Edit mode.
- Lesson Preview: Edit mode uses the same "Test in both directions?" Yes/No
  wording and side-name fields; direction sections add "See French, type
  English" alongside the due count.

### Checks

- TypeScript: 0 errors. Lint: passed. iOS bundle export: succeeded.

### Follow-up after device testing (13 December 2026)

- Page 2 example shows the answers in green (un magasin → a shop and
  a shop → un magasin); the page now scrolls above the keyboard.
- Side names reworded per Decision 079 ("Label each side (optional)").
- "Also accept" inputs have a green outline, a persistent comma hint and a tag
  for each alternative. Add Prompts shows "N prompts added".
- New `app/alternative-answers.tsx` page, opened from a single "Alternative
  correct answers" button on Lesson Preview; Edit mode no longer shows
  alternative-answer fields. Saving re-reads stored prompts so FSRS data is
  preserved.
- TypeScript: 0 errors. Lint: passed. iOS bundle export: succeeded.

### Second round of device feedback (15 December 2026)

- Add Prompts: the whole page scrolls (including above the keyboard), Done is
  pinned at the bottom, and the count reads "3/10 prompts" until 10, then
  "12 prompts".
- Lesson Preview: "All prompts" sits in a bordered box with its own scroll bar
  (max height), so long topics scroll inside it; the page also scrolls above
  the keyboard in Edit mode.
- New `HomeButton` component pinned top-right on non-tab screens (Decision 080).
  Leaving Add Prompts asks first; unfinished prompts are kept and resumed if
  the same topic name is used again. Duplicate-name check now only blocks
  finished topics.
- Alternative Correct Answers warns before discarding unsaved changes on Back,
  swipe back or Home (`usePreventRemove`).
- TypeScript: 0 errors. Lint: passed. iOS bundle export: succeeded.
- Labelling reworded per Decision 081: "Would you like to label your questions
  and answers?" with mixed examples (`LABEL_EXAMPLES` in
  `utils/topic-direction.ts`), fields behind "+ Add labels" on page 2.
- Roadmap: Decision 082 (multiple choice; AI-recommended testing format).


## 17 December 2026 — FSRS settings (Decision 088)

### Completed

- Recorded Decisions 083–088 (due-memory lessons and FSRS settings) and
  updated the Product Spec and AGENTS.md.
- FSRS scheduler moved to `utils/memory-scheduling.ts` as a single shared
  `scheduler`: `request_retention` 0.95 (was default 0.9) and
  `maximum_interval` 180 days (was default 36500); short-term steps still
  disabled.
- One-off `capExistingDueDates()` runs on app start: any stored due date
  (forward or reverse card) more than 180 days away is moved to 180 days from
  now. Only `due` changes; stability, difficulty, reps, lapses and last review
  are kept. A storage flag (`migration-088-due-date-cap`) stops it re-running.

### Checks

- Migration tested against a simulated store: far-off dates capped, other
  FSRS fields preserved, nearby dates and other topics untouched, second run
  skipped. Scheduler confirmed at 0.95 / 180.
- TypeScript: 0 errors. Lint: passed. iOS bundle export: succeeded.

### Not yet built

- Due-memory lessons (Decisions 083–087).


## 17 December 2026 — Home bar and "Also accept" naming (Decision 089)

- `HomeButton` is now an icon-only bottom bar: a large house icon (size 40) centred in the bar, with the same light haptic tap as the tab bar, safe-area aware, placed at the
  bottom of Create Topic, Test in Both Directions, Add Prompts, Lesson Preview
  and Also Accept.
- "Alternative correct answers" renamed "Also accept" (Lesson Preview button
  and page title).
- TypeScript: 0 errors. Lint: passed. iOS bundle export: succeeded.
