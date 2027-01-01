# Architecture and engineering decisions

These decisions follow the [core requirements](core-requirements.md). See the [production checks](../production/verification.md) for the configurations tested in Live.

## ADR-001 — Max for Live MIDI Effect, not VST3

**Decision:** use a Max for Live MIDI Effect (.amxd) before Serum 2 on the same track. Two-track MIDI routing creates unacceptable creative friction. Ableton-specific operation is a desirable tradeoff. The composer generates MIDI, not audio; do not confuse this device type with a MIDI Tool that writes notes to a clip.

Prototype in an actual Live Set. Confirm installed Live/Max versions, Serum plugin flavor, device availability and export steps. Keep source and necessary assets reproducible. Avoid requiring standalone Max licensing unless explicitly approved.

## ADR-002 — Expressive gesture output

The monophonic composer generates note-on/off and pitch trajectories in musical time. MPE is the target so pitch is expressed per note and other expression dimensions can be added later. MPE is not required to prove monophonic slides: a standard pitch-bend fallback may be demonstrated if host MPE routing fails, but must be clearly distinguished from completed MPE support. Resolve MPE limitations before extending to pressure or CC74 slide.

- Test actual downstream delivery into Serum 2, including correct range, channel lifecycle, event ordering, pitch reset and retrigger.
- Native transport-aware Max scheduling is preferred; JS UI redraw is not a playback clock. Evaluate jitter and drift empirically rather than promising sample-accurate MIDI.
- Stop, disable, seek, loop, reload and pattern edits must safely terminate active notes and neutralize stale expression. Define seek behavior explicitly.
- Maintain deterministic beat-based timing over tempo changes. Four reference kicks are UI markers only.

Candidate Max facilities include midiin/midiout, MPE-specific objects/device settings appropriate to the installed version, and transport-aware scheduling. Verify specifics rather than assuming compatibility.

## ADR-003 — Canonical musical state independent of UI

Versioned schema example (illustrative first pattern; final interpolation, bounds and metadata specified in issue #2):

~~~json
{
  "version": 1,
  "lengthBeats": 4,
  "gestures": [
    {
      "id": "a",
      "startBeat": 0.25,
      "durationBeats": 0.30,
      "note": 36,
      "velocity": 96,
      "pitch": [{"t": 0, "semitones": 0}, {"t": 1, "semitones": 0}]
    },
    {
      "id": "b",
      "startBeat": 1.20,
      "durationBeats": 0.72,
      "note": 36,
      "velocity": 96,
      "pitch": [{"t": 0, "semitones": 0}, {"t": 0.5, "semitones": -0.2}, {"t": 1, "semitones": -2}]
    },
    {
      "id": "c",
      "startBeat": 3.70,
      "durationBeats": 0.22,
      "note": 36,
      "velocity": 96,
      "pitch": [{"t": 0, "semitones": 0}, {"t": 1, "semitones": 0}]
    }
  ]
}
~~~

Beat 3 has no gesture, not a dummy muted note. Pitch offsets are relative to the gesture’s MIDI note. The value `t` represents normalized gesture time. Start and duration are measured in quarter-note beats. Curves can contain fractional semitones. For the initial monophonic model reject or constrain overlapping/cross-boundary gestures deterministically; future overlaps need separate semantics. Validate time bounds, finite values, curve ordering, supported bend range, note/velocity range and stable IDs. Define interpolation and edit/quantize behavior, including what happens to curves when duration is changed.

The canonical model is the source of truth. Rendering converts musical time into angle and pitch into radius; editor operations translate back to the model. Keep playback scheduling independent of graphics and use headless tests for evaluation, edits, transformations and serialization. Visual selection and zoom are separate from musical state. Persist patterns with Live Sets (evaluate pattr or another supported mechanism); maintain schema migration and explicit defaults.

## ADR-004 — Paired audio analyzer

The [implemented scope architecture](scope.md) covers the two devices, protocol, analysis math and limits. See [M2 spike evidence](../analyzer/README.md) for timing and passthrough tests.

The MIDI effect cannot read downstream Serum audio directly. Pair it with a separate Max for Live Audio Effect after Serum (or at an explicitly documented downstream tap) on the same bass track.

~~~text
Composer --MIDI/MPE--> Serum --audio--> Analyzer --> rest of chain
    ^                                    ^
    |                                    |
    |                              kick sidechain
    +----- paired analysis frames -------+
~~~

Analyzer responsibilities:
- Receive kick audio via supported Live device I/O and bass audio via its main input. Pass main audio through transparently; never add sidechain signal.
- Capture aligned time-domain sample windows on a common analyzer timebase, ideally referenced to the transport and actual kick onset, capturing through the next kick onset. Retain enough samples for phase inspection, with separate reduced-resolution display frames as needed.
- Publish bounded snapshots/metadata outside the time-critical signal path. Fields include pair/session identifier, capture sequence, sample rate, sample/beat origin, capture length, bass and kick samples or display summaries, tap/source info, validated alignment status, discontinuity/staleness. Display downsampling must not destroy polarity or conceal relative timing.
- Distinguish latency of returning display data from timing of captured samples. Do not transmit raw real-time audio between Max devices through send~/receive~ (unsupported in M4L). The scope uses control-message send/receive. Measure delivery latency separately. Use scoped identity and lifecycle handling to avoid cross-talk on duplicate/rack reload. Verify supported pairing strategies; avoid brittle track-name matching.
- Test known offset impulses and phase-shifted test signals, multiple sample rates/buffer sizes, plugin latency, track delay, Live delay compensation/monitor settings. Quantify residual offset and supported configurations. Flag unsupported or unvalidated alignment rather than claiming certainty. Measure transparent passthrough and CPU cost.

Composer responsibilities:
- Selected beat/gesture opens linked linear kick/bass overlay, with kick 1/next kick reference, real waveforms, MIDI onset/end and beat/ms axes. Zoom for fine timing and phase inspection. Clearly indicate missing/unpaired/stale/unvalidated captures.
- Edit the canonical gesture and observe subsequent captured audio; never imply a simulated wave is actual audio. No automatic synth-phase manipulation in M2.
- Continue normal sequencing with analyzer missing or disabled. Minimize rack setup; verify user-supplied sidechain selection and state recall.

Later ideas: kick-tail detection, overlap indications, onset suggestions, separate supported synth-phase control. Waveform overlap alone is not proof of problematic interference; any automatic alignment requires its own measured objective and validation.

## Validation and milestone gates

| Milestone | Required evidence |
| --- | --- |
| M0 | Actual Live Set with one-track device chain, asymmetric repeating pattern, audible glide, MPE or explicitly unresolved MPE with demonstrated mono fallback, save/reload, transport checks |
| M1 | Unit-tested canonical model, editable radial UI, real audible edit response, safe timing and persistence |
| M2 spike | Real inputs + transparent output, measured sample alignment, bounded frames, reliable pairing and documented limitations |
| M2 UI | Linked real waveform view and gesture editor, source/status indicators, repeatable rack setup |
| M3 | Deterministic musical transformations, multibar evolution, safe scheduling and Live automation |

Transport test matrix: arbitrary start/stop/seek, loop boundaries, 32+ bars without drift, 100/138/150 BPM and tempo change, edits while playing, missing instrument/analyzer, save/reopen. Record host versions and actual results. Automated tests validate pure model/curve/transformation behavior but do not substitute for the real host/audio tests.

## Relevant official reference starting points

- [Creating Max for Live devices](https://docs.cycling74.com/userguide/m4l/live_creatingdevices/)
- [Max for Live audio effects and latency](https://docs.cycling74.com/userguide/m4l/live_audiodevices/)
- [Live device routing](https://docs.cycling74.com/reference/live.routing)
- [Max for Live limitations](https://docs.cycling74.com/userguide/m4l/live_limitations/)
- [Max send control messages](https://docs.cycling74.com/reference/send/)

These document supported building blocks; none establishes this particular integrated two-device design as tested.
