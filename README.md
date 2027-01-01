# Geometric Bass Device

**Compose bass gestures, not bass notes.**

An Ableton Live composition and engineering environment for hypnotic psychedelic bass grooves, with an original radial gesture editor and a paired kick/bass scope.

> Project status: [M0.1 lab](lab/README.md) and [M0.2 per-note pitch prototype](prototype/README.md#verified-repeat) verified on Live 12.4.17 with Serum 2 VST3. [M0.3 release verification](docs/verification.md#release-results) passed on this setup.

**M1 completed on Live 12.4.17 with Serum 2 VST3.** Install **GB Radial.amxd**, **gb_radial_engine.js** and **gb_radial_ui.js** together from [editor](editor/README.md). Click Expand for the floating pitch editor and eight-bar sequencer. The [model](model/README.md) and [native sequencer](sequencer/README.md) run without an analyzer. See the [script refresh procedure](sequencer/README.md#external-script-refresh) when updating.

**M2 verified on direct tracks and a single Instrument Rack chain.** See the [scope lab](scope/README.md) for installation and [inside the scope](docs/scope.md) for capture, communication and interference measurements.

**M2.5 complete.** [Install GeoBass MIDI and GeoBass Analyzer](production/README.md) for the clean pair with named routing menus. See [production checks](production/verification.md) for Set recall and reuse.

## Vision

Conventional rolling and galloping basslines are already easy to create with a piano roll and Serum. This project focuses on the more organic, asymmetric, Zenon-influenced psytech approach: longer sliding movements in the space between kicks, subtle pitch curves, intentional silence, and repeated four-beat motifs that evolve over time.

A typical groove might have:

1. A short bass response after the first kick.
2. A sustained gesture sliding through most of the next inter-kick interval.
3. A deliberately empty beat.
4. A shorter, late gesture just before the next kick.

The circular bar is an editing surface, not a decorative visualization:
- Angle represents musical time within the loop; arc extent represents duration.
- Radial displacement represents pitch trajectory; missing arcs represent silence.
- Four kick reference points form a diamond; a moving playhead follows Live.
- Direct manipulation, fractional pitch, optional snapping and later geometric transformations enable creative discoveries that conventional note-grid editing makes difficult.

## Workflow

~~~text
One Ableton MIDI track
  Geometric Bass Composer (Max for Live MIDI Effect)
                       |
                       v MIDI / MPE
                    Serum 2
                       |
                       v Audio
  Geometric Bass Analyzer (optional Max Audio Effect) <--- Kick sidechain
                       |
                       v Audio unchanged
                  Downstream effects
~~~

The analyzer returns captured visualization data to the composer. Refine a selected gesture against actual kick and bass waveforms, from one kick onset through the next. The goal is a reusable rack, with only the kick source needing configuration. The composer must work without an analyzer.

## Core requirements

- **One-track workflow:** Max for Live MIDI Effect (.amxd) upstream of Serum 2, no separate MIDI-routing track. Ableton-specific is intentional.
- **MIDI/MPE-first:** external synth generates sound. Monophonic expressive pitch trajectories initially; actual downstream MPE support must be verified in Live. Ordinary pitch bend is an explicitly documented fallback, never a claim of MPE.
- **Continuous musical model:** independent beat-relative onsets/durations, base note, velocity, pitch curves and intentional rests; optional quantization rather than a mandatory note grid.
- **Reliability:** tempo/transport sync, deterministic event scheduling, no stuck notes or stale pitch bends, saved Live Set state, tests and reproducible device export.
- **Geometry as composition:** editable starts/ends, pitch curves, visual playhead and eventually musical-domain transformations and multi-bar evolution.
- **Audio-aware refinement:** real kick and post-synth bass audio overlay with validated relative timing; monitor only, never alter or mix kick into bass audio. Phase accuracy must be measured, not assumed.
- **Low friction:** no complicated routing every time a bassline is started; analyzer is optional and pairing should be robust.

## Roadmap

| Stage | Deliverable | Issues |
| --- | --- | --- |
| M0 — Integration | Single-track proof, asymmetric pattern, audible pitch glide, persistence | [#1](https://github.com/bmantoni/geometric-bass-device/issues/1) |
| M1 — Composition | Canonical gesture model; interactive radial editor | [#2](https://github.com/bmantoni/geometric-bass-device/issues/2), [#3](https://github.com/bmantoni/geometric-bass-device/issues/3) |
| M2 — Audio-aware editing | Paired analyzer feasibility and sample alignment; integrated waveform view | [#4](https://github.com/bmantoni/geometric-bass-device/issues/4), [#5](https://github.com/bmantoni/geometric-bass-device/issues/5) |
| M2 — Audio analysis | Beat heatmap, sub-bass bands and phase correlation. Explore sample zoom, frozen references and stereo/mono compatibility. | [#8](https://github.com/bmantoni/geometric-bass-device/issues/8) |
| M2.5 — Production packaging | Named routing, clean device builds and reusable GeoBass rack | [#9](https://github.com/bmantoni/geometric-bass-device/issues/9) |
| M3 — Evolution | Geometric transformations and morphing across bars | [#6](https://github.com/bmantoni/geometric-bass-device/issues/6) |
| Later | Additional MPE pressure/slide dimensions | [#7](https://github.com/bmantoni/geometric-bass-device/issues/7) |

Milestone ordering guides priorities. See the [M2 rack checks](scope/README.md#instrument-rack-recall-and-isolation) for validated configurations and limits.

### Starting M0

Follow the [implementation and test plan](docs/development.md) for #1. First prove an edit and replay cycle in one reusable Live Set, then build the groove and verify it in Serum 2. Prefer the Live API or Extensions SDK for host automation. Reserve Computer Use for gaps in those interfaces.

## Technical direction

Max for Live, initially Windows + Ableton Live + Serum 2. Use native Max transport and MIDI objects for timing-critical events, with a testable model and JavaScript/custom graphics (e.g., jsui/mgraphics) where suitable. Keep editable sources, configuration, reproducible export steps and validation evidence in Git.

Read [architecture](docs/architecture.md) and [development guardrails](AGENTS.md). The issues define milestone acceptance criteria.

## Non-goals for initial releases

Standalone VST3, JUCE/C++, built-in bass synthesis, mandatory external MIDI routing, automatic phase alignment, unrestricted polyphonic composition, audio effects or a preset marketplace.
