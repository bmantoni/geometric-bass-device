# M0.3 verification

Test the [published prototype](../prototype/README.md) at 7bf3499 on
Windows, Live Suite 12.4.17, bundled Max 9.1.5 and Serum 2 VST3 2.0.24.
Use the init sound and enable MPE in both Live and Serum. Leave Preview
off. Live commands here use the optional AbletonMCP bridge 2.0.1. No UI
automation. Keep local recordings, Sets and CSVs outside Git.

## Offline

Run `python -m unittest discover -s lab` and
`python -m unittest discover -s prototype`. Synthetic drift fixtures cover
a fixed path delay, accumulating error, a missing attack and a late release.
They test the detector only.

## Transport on the MIDI lab device

Start a blank Set without a synth, analyzer or MIDI input clip. Load
GB MPE Lab 02 (the GB MPE Lab build from prototype/build.py), Witness off.
Run `python lab/trace.py test.csv 180` with a fresh output name.
Use `python lab/check_groove.py test.csv` for lifecycle checks.
Compare status 145 and 129 pairs and 225 bend messages. Zero bend is
data 0,64. These are pre-output events. Host readback confirms operations
and positions, while UDP arrival times provide only approximate intervals.

| Exercise | Observed in Live |
| --- | --- |
| Play from zero at 100, 138 and 150 BPM, stop and restart each time | All three confirmed. First pulse intervals approximately 2.40, 1.74 and 1.60 s. No instrument needed. |
| Stop during slide at 138 | Truncated ramp to +1.137 st, note 36 off then bend center. Next start clean. |
| Start at 1.35 beats, tempo 100 → 150 during play | Started inside slide, first nonzero bend 69 units. Live reported 150 while running. |
| Seek back to 9.4 while playing | Live confirmed 9.4313 beats on readback. |
| Change Root 36 → 40, Bend +2 → −1 and toggle Enable off/on in playback | Parameter readback confirmed. Later trace shows pitch 40 and approximately −1 st. |
| Loop beats 4–8 at 138 BPM | Loop and play confirmed. Repeating late pulse, first pulse and slide across wraps. Loop disabled after test. |

Two time-limited traces cover 43 and 18 notes respectively. Both ended
with matched releases and centered bend. There was a gap between traces
around the running seek and live edits. Those operations have host
readback, without continuous event-level coverage across the gap.

## Clean device and drift method

Copy Geometric Bass.amxd into the User Library under Presets/MIDI Effects.
The installed SHA-256 matched the repo artifact:
`81A2B03B3CC82FAFE20E754E99D6C3D7A761142AF2AA0CF22ECF90F27E944F75`.
Remove the trace device. Load the release before Serum 2 on the same
empty MIDI track. Live reported exactly these two devices, with Device On,
Root 36, Bend 2.00 and Enable on. No test parameter or other MIDI track
in the signal path.

At 138 BPM record over 32 bars from beat zero with loop off and only a
muted Resampling track armed, monitoring off. Stop and disarm. Save and
unload the Set to release the WAV. Inspect clip offset and warp markers
before measuring. Run `python lab/drift.py "capture.wav"` with
`--start SECONDS` if the file has preroll.

Use left-channel samples, grouping crossings of 0.003 amplitude less
than 10 ms apart. Expect exactly 96 events in 32 bars with onsets at
0.25, 1.20 and 3.70 beats, releases at 0.55, 1.92 and 3.92.
Allow 15 ms onset error and 25 ms release error for scheduling and envelope.
Each corresponding first-to-last bar onset error must change by at most
3 ms. Check all short pulses within 0.5 Hz of MIDI 36 to catch stale bend.
Also require each slide midpoint to reach 69.30 Hz within 0.5 Hz for
the +2 st test. These are fixture tolerances, not sample-accuracy claims.

## Release recording and state recall

The operator confirmed MPE enabled in Live and Serum. The release
recorded 136.6507 beats at 138 BPM, with Arrangement loop off, Root 36,
Bend +2 and Enable on. Playback stopped, record mode cleared and the
capture track was disarmed. Analyze the first 128 beats of the clip.
In addition to the acceptance bounds above, the analyzer reports a
least-squares slope of mean onset error by bar as a diagnostic.

After recording, set Root to 39, Bend to −1.25 and Enable to off.
Live confirmed all three before saving. Save as Drift 138.als, switch
to an empty Set and reopen it. With playback stopped, compare the
reloaded chain and parameters before editing anything. The device
activator should still be on even though the internal Enable is off.
