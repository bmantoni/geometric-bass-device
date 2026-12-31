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
See [M0.3 verification](../docs/verification.md) for the tested loop and persistence behavior. Host bypass during a held note remains untested.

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
endpoint estimates. See the [verified repeat](#verified-repeat) for downstream evidence.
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
| Timing | Repeating three-note order after startup. Wide trace includes two additional attacks before the regular sequence during record startup. The saved wide clip starts 1.344 s into the WAV. Both extra attacks precede that start. No drift claim. |
| Controls | Live read back Root 36 and Enable on. Bend 0.25 was passed correctly but displayed as 0. Float style added after capture. Live read back 0.25 on the updated lab device. |
| Audio | Both WAVs measured after unloading. Initial pitch isolation and range checks failed. See below. |

These are raw messages at the input of iter/midiout. The bend figures use
the intended 48-semitone range. They do not establish downstream MPE.
The release-only device subsequently passed the M0.3 clean load check.


### Initial Serum capture, 120 BPM

Live stored MpeEnabled=true on the Max device and the Serum PluginDevice.
Serum's internal menu state during this run is unknown. The nested VST3
preset metadata has a separate MpeEnabled=0. Do not use this preset field
as proof of the plug-in's runtime state.

The saved wide Arrangement clip has LoopStart 2.688 beats with a linear
120 BPM map. Skip the preceding 1.344 s in the raw WAV. For these takes use
`python lab/check_groove.py --start 1.344 --bars 2 "wide.wav"` and
`python lab/check_groove.py --bars 2 "fine.wav"` with the actual paths.
The checker uses 120 ms Hann windows and a 0.05 Hz search grid. Grid
spacing is not a measurement accuracy claim. Ignore the reference band
when Witness is off.

| Signal | First pulse at 0.20 s | Late slide at 0.88 s, bars 1 / 2 | Expected near 0.88 s |
| --- | ---: | ---: | ---: |
| Wide bass | 65.40 Hz | 65.60 / 65.65 Hz | 71.6 Hz |
| Wide reference | 233.05 Hz | 233.95 / 233.95 Hz | 233.08 Hz |
| Fine bass | 65.40 Hz | 65.45 / 65.45 Hz | 66.15 Hz |

The wide reference moved with the bass. This is consistent with a shared
bend using roughly ±2 st sensitivity. It does not establish the cause.
The middle of beat three (1.1–1.4 s) was silent in both bars of each take.
This initial failure prompted the controlled repeat below.

### Repeat with Serum MPE switched on

The operator found MPE off inside the fresh Serum 2 instance and enabled
it before the repeat. The updated lab device displayed 2.00 and 0.25.
Each trace contains eight channel 2 notes, matching releases and three
ramps. Wide reached 1.998 st with 267 nonzero updates per ramp, fine
reached 0.252 st with 43. Both returned to center. The wide test also
used a simultaneous channel 3 reference.

Run the following on the two raw takes, supplying --start in seconds if
a file has preroll. Use the init sound, 120 BPM and MIDI 36.

~~~text
python lab/check_groove.py --bars 2 --check wide "wide.wav"
python lab/check_groove.py --bars 2 --check fine "fine.wav"
~~~

Before reading the new WAVs, the following tolerances were chosen for
this fixture. The root and three slide windows must agree with the linear
pitch plan within 0.50 Hz for wide and 0.20 Hz for fine. The wide reference
must stay within 0.35 Hz of 233.08 Hz with at least 40% of the bass peak
amplitude. The bass peak must reach 0.001 and the middle rest must remain
below or equal to 0.0001 in absolute sample units. These bounds allow for
spectral window averaging while distinguishing the intended movement
from the earlier global response. Both original takes failed the new check.


### Verified repeat

**M0.2 passed on the tested setup.** Live and Serum both had MPE enabled.
The saved Groove MPE Set shows MPE enabled on the Max and VST3 devices,
with both Arrangement clips starting at WAV time zero. The GB MPE Lab 02
build from 823bf4e ran with Root 36. Two bars per 48 kHz WAV passed the
checks above. Keep the Set, WAVs and trace CSVs local.

| Signal | 0.20 s | 0.68 s | 0.78 s | 0.88 s | Late pulse, 1.905 s |
| --- | ---: | ---: | ---: | ---: | ---: |
| Wide bass, Hz | 65.40 | 67.05–67.10 | 69.30 | 71.50–71.55 | 65.40 |
| Simultaneous reference, Hz | 233.05 | 233.05–233.10 | 233.15–233.20 | 233.20–233.30 | — |
| Fine bass, Hz | 65.40 | 65.60 | 65.85 | 66.15 | 65.40–65.45 |

The reference stayed within 0.22 Hz of target as the bass moved. The
observed trajectories match independent per-note bending at the intended
sensitivity. No mono fallback is needed on this configuration. The last
slide window is centered 80 ms before release. The full ramp extrema
come from the MIDI trace, not a sustained endpoint in the audio.

An additional rhythm check added after inspection detects onsets above
0.003 absolute amplitude, grouping gaps up to 10 ms. All four bars had
three attacks within 1.5 ms of 0.125, 0.600 and 1.850 s (15 ms test
tolerance). The middle rest was digitally silent. The late pulse returned
to the root within the 0.5 Hz tolerance. This short check cannot establish
long-run timing or drift.

The operator heard a much clearer glide after enabling MPE in Serum.
Offline verification passed 14 lab and 3 prototype tests. The subsequent release checks are recorded in
[M0.3 verification](../docs/verification.md).
