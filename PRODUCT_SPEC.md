# Saffy Product Specification

This document defines how Saffy should behave as a product.

It describes current intended product behaviour, not technical implementation.

If a product behaviour has not yet been decided, it must be marked **OPEN**.
An OPEN question must not be implemented based on assumption.

A product decision being specified here does not necessarily mean it has
already been built. Refer to `DEV_LOG.md` for implementation status.


---

# 1. Product Purpose

Saffy is a recall-focused learning app designed to help learners remember
information over time.

The learner gives Saffy what they need to know.

Saffy observes how successfully each individual memory is recalled, learns
what the learner is likely to forget, and brings memories back at useful times.

Saffy's objective is not to maximise repetition.

Its objective is to strengthen long-term retention through appropriately
timed retrieval practice.


---

# 2. Core Learning Principle

Saffy should be evidence-led.

Saffy does not assume:

repetition = learning

or:

correct once = mastered

Instead, Saffy observes how each individual memory behaves over time and
uses that evidence to decide what the learner needs next.

Observed retrieval should take precedence over self-assessment.

Core principle:

**Saffy recommends. The learner decides.**


---

# 3. Definitions

## Prompt

A question-and-answer pair that the learner wants to remember.

Each prompt is treated as an individual memory and develops its own learning
history and schedule.

In a two-way topic, each direction of a prompt is a separate memory with its
own learning history and schedule.


## Learner-facing progress

The MVP does not expose Seeded, Depositing or Banked as learner-facing memory
states.

Instead, Saffy communicates progress through:

- lesson score
- correct / incorrect / skipped answer breakdown
- successful retrievals
- upcoming reviews and due material

FSRS remains responsible for scheduling and due-date calculation internally.
Learners do not need to understand or manage FSRS directly.


## Due

A memory is due when its scheduled review time has been reached.

FSRS determines when an individual memory becomes due.


## Retrievability

The estimated probability that a learner could successfully recall a memory
right now.

Retrievability is NOT a percentage of how well something has been learned.


## Internal memory strength signals

FSRS may model internal signals such as stability, difficulty and
retrievability as part of its scheduling process.

These are implementation-level concepts used by the scheduling engine and are
not a learner-facing product model in the MVP.


## Difficulty

A measure of how difficult an individual memory appears to be for that
individual learner.

Different prompts can therefore develop different learning schedules.


---

# 4. Memory Lifecycle

The MVP intentionally does not expose a learner-facing memory lifecycle
consisting of Seeded, Depositing and Banked.

Instead, Saffy should communicate progress as the learner experiences it:

- lesson score
- correct vs incorrect vs skipped answers
- successful retrievals
- upcoming reviews

FSRS remains responsible for the underlying scheduling logic and due-date
calculation for each individual memory.

The learner does not need to understand or manage internal memory states in
order to use Saffy effectively.

A memory's learning history remains important, even when the learner is not
shown a literal state label.

Stored prompts contain a legacy internal `memoryState` field for compatibility
only. It is frozen, has no product meaning and does not affect scheduling
(Decision 067). There is no Depositing → Banked threshold; that question is
retired.

---

# 5. Scheduling

Saffy uses FSRS to determine when individual memories should be reviewed.

FSRS is the scheduling engine underneath Saffy's user-facing learning
experience.

The learner should not need to understand or manage FSRS.


## FSRS settings

For the MVP (Decision 088):

- Target retention: 95%. Each review is scheduled for when FSRS estimates a
  95% chance the learner still remembers the answer.
- Maximum interval: 6 months (180 days).

Changing these settings must not erase or reset any memory's learning history.


## Answer mapping

For the current MVP:

Correct answer → FSRS Good

Incorrect answer → FSRS Again

Skipped answer → FSRS Again

The learner does not manually choose an FSRS rating.


## Short-term scheduling

FSRS short-term learning steps are currently disabled.

Saffy does not automatically repeat an incorrectly answered memory a few
minutes later simply to produce an immediate correct response.


## Incorrect answers during a lesson

Incorrect or skipped memories are not automatically repeated within the same
lesson.

Saffy records the failed retrieval, updates the memory's FSRS scheduling data
and learning history, and allows FSRS to determine when the memory should next
be tested.

The learner does not need to immediately answer an incorrect memory correctly
in order to complete a lesson.

## Results Screen

The Results screen represents the lesson that has just been completed.

It is not a cumulative learning dashboard and should refresh after each lesson.

The Results screen should show the learner's lesson performance and how that
performance affects future retrieval practice, without exposing a learner-facing
mastery state system.

### Lesson score

Show the learner's performance in the lesson.

For example:

8 / 10

80%

The score reflects performance in this lesson only. It is not a measure of
memory strength, mastery or long-term retention.


### Answer breakdown

The learner should be able to review which prompts they answered:

- Correctly
- Incorrectly
- Skipped

Where relevant, Saffy should show:

- The prompt
- The learner's answer
- The correct answer

This section describes what happened during the lesson. It is a direct record
of retrieval performance and should not imply a separate learner-facing memory
state system.


### Successful retrievals and upcoming reviews

Saffy should help the learner understand how the lesson affected future
practice without inventing a visible mastery ladder.

Examples of useful signals include:

- which prompts were successfully recalled
- which prompts were missed or skipped
- which memories are due for review soon
- when memories are next scheduled for review based on the learner's actual
  retrieval performance

This is distinct from a user-facing memory stage model.

Saffy does not need to expose internal FSRS values such as Stability,
Difficulty or Retrievability on the Results screen in the MVP.


### Results are lesson-specific

The Results screen changes after every lesson.

It describes:

1. What happened in this lesson
2. What was successfully retrieved
3. What Saffy is scheduling for future reviews

Longer-term or cumulative learning analytics may be surfaced elsewhere in
Saffy in future.

## Early reviews

More reviewing does not automatically mean more learning.

If a user chooses to practise something significantly earlier than Saffy
recommends, Saffy should explain that appropriately spaced retrieval is more
useful for long-term retention.

Saffy should NOT prevent the learner from continuing.

Example:

"These memories aren't due just yet.

Saffy recommends waiting a little longer. Giving your memory time between
recalls makes the next retrieval more useful for long-term retention."

Actions:

- Practise anyway
- Come back when they're due

This message appears when nothing is due and the learner taps Start lesson.
The section shows "Nothing due" and when the next review is. Practise anyway
tests the memories due soonest, up to the selected size. Full Lessons never
show this message (Decision 087).

An early voluntary review is recorded like any other review: the result is
rated (Correct → Good, Incorrect/Skipped → Again) and passed to FSRS, which
adjusts the memory's schedule. FSRS accounts for timing itself, so a correct
answer given early lengthens the interval less than the same answer given when
due (Decision 077).


---

# 6. Lessons

Saffy supports a distinction between recommended learning and learner-chosen
practice.


## Topic separation

A lesson contains memories from one topic only.

Saffy must not mix prompts from different topics within the same lesson.

The lesson experience should focus on what the learner successfully recalled,
what they missed, and what is due next, rather than on a visible learner-facing
memory state model.

This applies even when memories from several different topics are due at the
same time.

For example, if a learner has due memories in both Italian Vocabulary and
Arabic Vocabulary, Saffy should not combine those memories into a single
lesson.

Each topic retains its own lesson context.


## Recommended lessons

Saffy's recommended lessons should be generated from memories that FSRS
determines are due.

Recommendations should respect topic boundaries.

If memories are due across multiple topics, Saffy may surface that multiple
topics require attention, but each lesson should contain memories from only
one topic.

The learner can therefore complete recommended learning one topic at a time.


## Lesson size

Having a large number of due memories within a topic should not automatically
create an extremely long lesson.

Saffy should recommend a sensible default lesson size.

For the MVP, the recommended default is:

**10 memories**

The learner should also be able to choose:

- 5
- 10
- 15
- 20
- All due

The lesson size always starts at 10 (Decision 084).

On Lesson Preview, each direction section (or the single section of a one-way
topic) shows the due count, the lesson size choice and a main "Start lesson"
button. "Full lesson" is a smaller secondary option (Decision 083).

If fewer memories are due than the selected size (5–20), the lesson is topped
up with the memories due soonest. "All due" never tops up. The start button
shows counts only, e.g. "Start lesson · 4 due + 6 more", never which prompts
are included (Decision 085).


## Selecting memories for a recommended lesson

When the number of due memories within a topic exceeds the selected lesson
size, Saffy selects randomly from the due memories, giving priority to due
memories that were left out of a previous lesson (Decision 076).

Due memories that are not selected stay due, so they are never lost; the
priority ensures no due memory is repeatedly passed over.

A "left out" flag is kept per topic and direction. It clears once the memory
is tested in any lesson, including a Full Lesson. If the learner quits
part-way, selected memories they did not reach also count as left out
(Decision 086).


## Full lesson

A learner should also be able to choose an individual topic and practise its
material rather than only following Saffy's recommended lesson.

A full lesson may test all prompts in the selected topic.

This is separate from Saffy's recommended due-memory lesson and should focus on
retrieval performance, successful recall and upcoming review timing rather than
exposing a separate user-facing state model.


## Lesson direction

A topic is either one-way or two-way, chosen by the learner when the topic is
created and changeable later.

In a two-way topic, each prompt can be tested in either direction. Each
direction is a separate memory with its own FSRS card and due date. Both
directions are created from day one.

Directions are labelled using the topic's optional side names (for example
French → English). Without side names, Saffy uses Question → Answer and
Answer → Question. Side names can be renamed later.

A lesson tests one direction only. The pre-lesson page shows a section for each
direction, with its own due count and option to start. Mixing directions within
a lesson may be revisited in future.

Turning two-way on for an existing topic creates reverse memories for every
prompt, due immediately. Turning it off hides the reverse direction without
deleting its learning history; turning it back on resumes that history.

The Results screen shows which direction the lesson tested.

The "Last lesson" time on the pre-lesson page remains one per topic, not one
per direction.

Which direction Saffy recommends when both directions have due memories is:

**OPEN**


## Lesson order

Prompts within a lesson should not always appear in the same predictable
order.

The current MVP randomises lesson prompts.


---

# 7. Answer Evaluation

Saffy should determine whether a learner successfully recalled the expected
answer.

Each prompt has:

- A primary correct answer
- Optional alternative accepted answers

Alternative accepted answers allow the learner to specify other responses
that should count as correct.

For the current MVP, answer evaluation is deterministic rather than
AI-generated.

Saffy should tolerate simple formatting differences that do not change the
meaning of the answer, according to the current implemented answer
normalisation rules.

AI-based semantic answer evaluation is not part of the current MVP unless
separately specified.

In two-way topics, each side of a prompt may have alternative accepted answers.

Leading English articles (a, an, the) are ignored. Other languages' articles
are not, so "le chien" and "chien" are different answers; articles matter for
learning noun genders. A known edge case is accepted: a non-English answer
beginning with the word "a" (for example "a casa") has it stripped.

Accents must be typed correctly.


---

# 8. Learner Control

Saffy recommends. The learner decides.

Saffy should recommend what the learner needs to practise, while still
allowing the learner to take control of their learning.

Users should be able to:

- Follow Saffy's recommended learning
- Choose an individual topic
- Review recent lesson performance and upcoming reviews
- Start a full lesson
- Practise material before it is due
- Choose the size of a recommended lesson

Recommended learning should respect topic boundaries rather than mixing
different topics into one lesson.

Saffy should educate rather than restrict.


---

# 9. Topic and Prompt Creation

Users create topics containing question-and-answer prompts.

The current MVP uses manual prompt creation.

A topic requires a minimum of 10 prompts before the learner can proceed with
the normal learning flow.

New prompts enter the learning system and are scheduled by FSRS according to
retrieval performance. The MVP does not expose a separate learner-facing seed
state.

Users may provide alternative accepted answers for individual prompts.

Topic creation is a step-by-step flow (Decision 078):

1. Name the topic. Names of finished topics cannot be reused, ignoring case.
   An unfinished topic with the same name is resumed (Decision 080).
2. "Test in both directions?" Yes or No, illustrated with a French vocabulary
   example. If Yes, the learner may optionally name each side (for example
   French and English) and sees which directions they will be tested in.
   A Continue button moves on.
3. Add prompts. Two-way topics can add alternative answers for both sides;
   one-way topics for the answer only.

"Also accept" fields are collapsed by default behind a "+ Also accept" link
under the field they belong to.

For an existing topic, alternative correct answers are edited on a dedicated
"Also accept" page opened from Lesson Preview, not inside Edit mode
(Decisions 079, 089).

Side names are optional labels only: they name the two lessons (for example
French → English) and label fields, and do not affect testing or marking.


## Adding prompts to an existing topic

Adding new prompts to an existing topic is intended product behaviour.

**IMPLEMENTATION STATUS:** Not yet built.


## Importing a structured list

In the MVP, learners can create a topic from an existing list of
question-and-answer pairs instead of typing each prompt (Decision 090):

- Paste a list, choosing what separates question from answer (for example
  dash, tab, comma or new line).
- Upload a file (.docx, .csv or .txt), where each line or two-column table row
  is one prompt.

Saffy shows every parsed prompt for the learner to check and correct before
saving. The topic then follows the normal creation steps (name, testing in
both directions, alternative answers). Imported prompts are new memories and
are due immediately; due-memory lessons spread them out by lesson size.

No AI is involved: Saffy only splits the learner's own pairs.

**IMPLEMENTATION STATUS:** Not yet built.


## AI extraction from unstructured material

Uploading unstructured material (for example lecture notes) and having AI
decide the questions and answers remains post-MVP (Decisions 015, 090). It
would require a server, has a per-use cost, and needs careful review of
AI-generated prompts.


---

# 10. Help Me Remember This

At MVP, users can add their own memory cues to individual prompts to help them
recall information they are finding difficult to remember.

Post-MVP, AI may suggest personalised memory cues, techniques or associations
which the user can choose to save against individual prompts.

AI-generated memory cues should not replace retrieval practice.


---

# 11. Visual Representation of Memory Progress

Saffy may use a numerical or visual indicator to help learners understand
relative memory strength or upcoming review timing.

This is not an MVP requirement and remains a future, undecided feature.

The indicator should reflect a memory's learning history and underlying
memory evidence rather than simply the percentage of questions answered
correctly.

The methodology for calculating this indicator is:

**OPEN**

The MVP should avoid a literal seed/deposit/bank visual language and instead
use progress signals that describe actual learning outcomes, such as lesson
score, successful retrievals and review timing.

The visual representation of memory progress should have its own distinct
identity.


---

# 12. Initial Familiarity Rating

Potential future feature.

When adding material, users could rate how well they believe they already
know it once:

- New to me
- A little familiar
- Know it fairly well
- Know it very well

This would NOT override observed retrieval or FSRS scheduling.

Observed retrieval should take precedence over self-assessment.

One potential use is showing learners the difference between perceived
knowledge and demonstrated recall.

**MVP STATUS: UNDECIDED**


---

# 13. Cram / Exam Mode

Cram / Exam Mode is Post-MVP.

A future mode may allow a learner to provide an exam or deadline.

Saffy could then optimise for near-term recall rather than its normal
long-term retention objective.

Learning goals may eventually exist at topic level because different topics
may have different objectives.

**MVP STATUS: EXCLUDED**


---

# 14. Product Rules for Unresolved Behaviour

Where this specification says OPEN, UNDECIDED or requires further research:

**Do not invent a product decision in order to complete an implementation.**

The question should remain unresolved until a product decision is made.

Technical implementation should follow product behaviour, not determine it.


---

# 15. Source of Truth

This document describes Saffy's current intended product behaviour.

`DECISION_LOG.md` records the history and reasoning behind product decisions.

Later decisions may supersede earlier decisions in the Decision Log.

`DEV_LOG.md` records what has actually been implemented.

A feature appearing in this Product Specification does not necessarily mean
that feature has already been built.

If an older Decision Log entry conflicts with the current Product
Specification, the current Product Specification takes precedence unless a
newer explicit decision says otherwise.