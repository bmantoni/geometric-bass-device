# Development instructions

## Project context

Read README.md and docs/architecture.md before making substantive changes. GitHub issues define the current scope and acceptance criteria. Start with issue #1; keep work on later stages out of the first prototype.

## Implementation guardrails

- Preserve one-track Live workflow. Max for Live MIDI Effect before Serum 2; optional audio analyzer afterward. Do not replace with a VST3 generator, native synth, mandatory second MIDI-routing track or external service without explicit project direction.
- Compose continuous gestures, not a fixed 16-step sequencer. Keep musical state, timing and graphics separate. Optional snapping must not remove continuous timing or fractional pitch.
- Prefer simple native Max scheduling and MIDI facilities; never use UI refresh/timers for timing-critical sequencing.
- End notes and reset expression safely. Do not silently claim MPE after demonstrating only standard pitch bend.
- Analyzer is optional and must pass bass audio through unchanged. Do not mix the kick sidechain into bass audio, use unsupported cross-device real-time audio paths, or claim sample/phase accuracy without measured evidence.
- Avoid unnecessary dependencies, paid tooling and proprietary assets. Commit editable source and reproducible device export/setup instructions. Include version requirements.

## Development workflow and evidence

- Follow [the development plan](docs/development.md). Prefer the Live API/Object Model or Ableton Extensions SDK for Live automation. Use Computer Use only as a last resort and document the gap. Never use UI timing as measurement evidence.
- Keep each change focused on its issue and document material design deviations.
- Write automated tests where behavior can be tested independent of Live (schema, curve evaluation, event planning, serialization, transformations).
- Record real Live/Max/Serum setup, steps, results and known limits for host-specific manual checks. If the development environment cannot run Live/Serum, explicitly mark those checks pending and provide exact steps for user audition; do not report success based on mocks.
- Include test results and relevant artifact paths in implementation handoff/PR. Avoid committing private session files or proprietary Serum presets.
- A documentation-only change does not imply a working device. No milestone is complete until its applicable acceptance criteria are verified.
