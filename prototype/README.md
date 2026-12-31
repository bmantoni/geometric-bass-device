# M0.2 prototype

Run `python prototype/build.py` from the repo root to regenerate the native
Max graphs and unfrozen devices. Edit build.py for repeatable changes.
The generated Geometric Bass.maxpat can also be opened in Max. Preserve
hand edits separately before regenerating. Run tests with
`python -m unittest discover -s prototype` and `python -m unittest discover -s lab`.

Load Geometric Bass.amxd on an empty MIDI track immediately before Serum 2.
No input clip is needed. Keep volume modest and select a sustained init
sound. Enable MPE in Live's plug-in menu and in Serum's own menu. Member
pitch sensitivity must be ±48 semitones. The Bend control specifies the
target interval, not the synth sensitivity.

## Signal flow

The patch uses [plugsync~](https://docs.cycling74.com/reference/plugsync~/)
play state and fractional quarter-note position. The host drives evaluation
at scheduler updates. Position maps to 480 ticks per beat modulo four beats,
without an accumulating timer. A short note runs at 0.25–0.55, the linear
slide at 1.20–1.92, and a late pulse at 3.70–3.92. Beat three is empty.
The device generates notes and consumes no incoming clip data.

Root defaults to MIDI 36 and is latched at note start. Bend defaults to +2
semitones and accepts fractional values down to -2. Enable gates playback.
The native graph sends channel 2 note-on, 14-bit bend (LSB first), note-off
and center. On stop or disable it releases the latched note. Entering a
window midway plays its remainder. Seeking within the same window retains
the active voice and recomputes bend. Stop before reloading the patch.
Loop discontinuities, host bypass and persistence still require M0.3 checks.

## Lab variants

The build also writes ignored GB MPE Lab and GB Mono Trace files.
Use one at a time in place of the release graph. Lab variants send raw
pre-output triples to loopback UDP port 17402. Start
`python lab/trace.py take.csv 30` before play, using a new filename.
Use the [lab recording steps](../lab/README.md) at 120 BPM, start at zero
and leave the input track clip-free. Save locally and unload before reading
locked recordings. Run `python lab/check_groove.py take.csv take.wav`.
Only use the CSV checker for MPE mode. Receiver timestamps include UDP
and OS scheduling delays.

For a wide test set Bend to 2 and Witness on. This adds MIDI 58 on channel
3 during each note. Check for a steady 233.08 Hz tone while channel 2 moves
from 65.41 toward 73.42 Hz. A global bend would also move the reference.
For a fine test set Bend to 0.25 with Witness off. Expect a target near
66.36 Hz. Use amplitude alongside frequency because an empty band still
has a numerical maximum. Spectral windows report local averages, not
endpoint estimates. MPE is pending until downstream evidence is available.
The mono diagnostic instead uses channel 1 and ±2 sensitivity. A successful
mono test alone cannot verify MPE.

## Desktop run, 2026-12-31

Same Windows host and bridge as M0.1. Live 12.4.17, Max 9.1.5,
Serum 2 VST3 2.0.24 default sound, 120 BPM, 4/4. The MPE Lab variant
ran before Serum 2 on one MIDI track with no source clip. Two muted
Resampling tracks were recording fixtures. No UI automation.

| Check | Observation |
| --- | --- |
| Offline | 3 graph/export and 9 lab tests passed. |
| Wide trace | 11 channel 2 notes, 11 simultaneous channel 3 notes. Four ramps of 267 nonzero updates reaching +1.998 st. |
| Fine trace | 8 channel 2 notes, no reference voice. Three ramps of 43 nonzero updates reaching +0.252 st. |
| Cleanup | Both pre-output traces ended with all notes released and bend centered. |
| Timing | Repeating three-note order after startup. Wide trace includes two additional attacks before the regular sequence during record startup. Check count-in and PPQ changes in the transport matrix. No drift claim. |
| Controls | Live read back Root 36 and Enable on. Bend 0.25 was passed correctly but displayed as 0. Float display style added after capture, pending host recheck. |
| Audio | Both takes recorded. File access blocked while Set loaded. Pitch isolation, synth settings and listening pending. |

These are raw messages at the input of iter/midiout. The bend figures use
the intended 48-semitone range. They do not establish downstream MPE.
The release-only device still needs a clean load check. No fallback
conclusion or M0.2 completion claim yet.
