# Core requirements

These engineering requirements guide GeoBass development. See the [architecture decisions](architecture.md) and [verification notes](../production/verification.md) for implementation choices and tested configurations.

- **One-track workflow.** Place the Max for Live MIDI effect before Serum 2 on a single Ableton Live MIDI track. Playback must work without a separate MIDI routing track.
- **MIDI and MPE.** An external synth generates the sound. Support monophonic pitch trajectories and verify per-note expression in Live. Document ordinary pitch bend separately if used as a fallback.
- **Continuous musical model.** Store each gesture’s beat-relative onset, duration, starting MIDI note, velocity and pitch curve independently. Preserve intentional rests and make snapping optional.
- **Reliability.** Follow Live’s tempo and transport. Schedule events deterministically, release active notes, reset pitch bends and restore musical state from the Set. Maintain automated tests and reproducible device exports.
- **Geometric composition.** Make starts, ends and pitch curves editable on the ring. Show the playhead and support multi-bar variations. Apply future transformations to musical data.
- **Audio analysis.** Compare captured kick and post-synth bass audio at the analyzer inputs. Preserve stereo bass passthrough and keep the kick out of the bass output. Measure timing and label phase limitations.
- **Setup and pairing.** Keep the analyzer optional. Pair devices reliably within one track or rack chain, retain valid routes across Set reloads and let users choose a kick by name.

## Outside the initial scope

Standalone VST3 or JUCE/C++ implementations, built-in bass synthesis, mandatory external MIDI routing, automatic phase alignment, unrestricted polyphony, audio effects and a preset marketplace.
