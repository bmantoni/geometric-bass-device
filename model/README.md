# Groove model v1 (issue #2)

Run `node --test model/*.test.js` from the repository root with Node 24.
The [example](example.json) follows the architecture sketch. The object
model is plain JSON. Only the edit adapter knows about Max.

- Groove fields are version 1, positive lengthBeats and an onset-ordered
  gestures array. Use empty() for a four-beat rest. Parsing requires all
  three fields. There are no older versions. Reject unknown versions or
  fields rather than dropping data. Future versions need explicit migration
  before validation. Preserve the last valid groove on an invalid edit.
- Each gesture has an immutable unique nonblank string id, startBeat ≥ 0,
  positive durationBeats, integer MIDI note 0–127 and velocity 1–127.
  No overlap or wrap across the loop end. Touching is allowed. Times are
  quarter notes and intervals are half-open. Negative host time is silent.
  Evaluation tolerates a few units of floating-point error at boundaries.
- Pitch points have strictly increasing normalized t from 0 through 1 and
  finite semitones within ±48. The optional interpolation field defaults
  to linear. Smooth interpolation uses 3u² − 2u³ independently on each
  segment, with horizontal tangents at control points. Neither mode
  overshoots. Resizing preserves normalized points. Endpoint values define
  the limiting pitch immediately before release.
- add, update and remove return detached grooves. Updates take a stable ID
  and a partial gesture. A pitch edit replaces the full point array.
  To snap explicitly, call snap(beat, stepInBeats) before submitting an
  edit. Zero disables it, nearest ties round upward. Validation still
  rejects a collision or a collapsed duration after snapping.
- The continuous model does not store ticks. compile rounds absolute
  boundaries to nearest 1/960 beat for playback and rejects collapsed
  events and loops outside 1–61440 ticks. Actual output is additionally
  limited by Max scheduler updates. A very short gesture between two
  scheduler reports can be missed. Pitch bend maps ±48 st to 0 and
  16383 with 8192 neutral. Null rows indicate silence.
