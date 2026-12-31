# Implementation and test plan

This is the planned workflow for [issue #1](https://github.com/bmantoni/geometric-bass-device/issues/1). See the [lab instructions and evidence](../lab/README.md) for the completed M0.1 checks. The [M0.2 prototype](../prototype/README.md#verified-repeat) passed the two-depth pitch isolation check. [M0.3 results](verification.md#release-results) cover the transport matrix, clean release, long run and state recall. Keep all three steps in M0.

## M0.1 — Prove the edit and replay loop

1. Record Live, bundled Max and Serum 2 versions and plugin format. Create a reusable local `Geometric Bass Lab.als` with a minimal editable Max MIDI Effect immediately before Serum 2 on one track. Use a simple, sustained test sound. Optional reference kick and audio recording tracks are test fixtures only. Keep the Set, recordings and proprietary presets local. Commit setup instructions.
2. With the Set open, change one test note, audition it in Max Preview, save from Max and confirm the change in Live with Preview off. Verify external script reload separately when scripts are introduced. Editing a file on disk may require an explicit reload. Document the shortest working refresh sequence for each change type. Release active notes and reset bend before reloading.
3. Run one start/play/stop check and collect a timestamped MIDI trace and a short post-Serum recording. Verify that the capture can be read and measured. Repeat after an edit without rebuilding the Set. Record any manual steps or unsupported operations. Keep the harness small and separate from the shipping device.

## M0.2 — Build the audible prototype

Use native Max scheduling for the four-beat short response, sustained glide, rest and late pulse. Add root, bend and enable controls. Check subtle and larger bends with matching Serum settings. Compare the planned events, actual channel and note lifecycle, and recorded pitch. An audible mono glide alone cannot establish per-note MPE delivery. Document the evidence and any unresolved MPE limitation if a channel-bend fallback is needed.

## M0.3 — Verify and audition

Run the [transport matrix](architecture.md#validation-and-milestone-gates) with Preview off, including 100/138/150 BPM, tempo changes and at least 32 bars of drift measurement. Check note and bend cleanup, save/reopen and a fresh device load without development helpers. Record the setup, revision, expected and observed results, measurement method, tolerances, limitations and pass/fail/pending status. Reserve a listening pass for groove and glide feel. Deliver editable source, the device and reproducible export steps.

## Automation choices

- Run pure tests outside Live for event planning and, from M1, gesture math, editing and persistence.
- In the lab Set, prefer the [Live API and Object Model](https://docs.cycling74.com/apiref/lom/song/) for transport, tempo and position. Evaluate the [Extensions SDK](https://www.ableton.com/en/live/extensions) for setup or inspection where useful. Verify supported operations on the installed version. Keep test commands separate from musical scheduling.
- Use MIDI traces for event ordering and audio samples for onset and pitch measurements. Account for the patch envelope and latency. Reuse capture methods for the M2 alignment study only after validating its separate reference tests.
- Use Computer Use only as a last resort for a specific unsupported step. Record the gap. Leave unrun checks pending with reproduction steps. Report automated host checks, offline tests and human audition separately.
