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

## Release results

**Pass on the tested setup, 2026-12-31.** The clean release had no
trace helper, analyzer or source clip. No Max editor or Preview was used.
The 138 BPM capture was made before changing the controls for recall.

### Recorded audio

The saved clip starts 0.6133332813 beats into the raw WAV. The linear
warp map gives 0.266666644 seconds at 138 BPM. Measure from that offset,
without fitting the start to a detected attack. Run the command below
on the local WAV in Samples/Recorded. Repeat with --bars 34 for the
extended check.

~~~text
python lab/drift.py "GB Drift 138 0001 [2026-12-31 103946].wav" --start 0.266666644 --bars 32
~~~

| First 32 complete bars | Observed | Acceptance |
| --- | ---: | ---: |
| Separate pulses | 96 | 96 |
| Maximum absolute onset error | 2.997 ms | ≤15 ms |
| Maximum absolute release error | 11.659 ms | ≤25 ms |
| Largest corresponding onset shift, bar 1 to 32 | 0.981 ms | ≤3 ms |
| 64 short pulse frequencies | 65.25–65.50 Hz | 65.41 ±0.50 Hz |
| 32 slide midpoint frequencies | 69.20–69.30 Hz | 69.30 ±0.50 Hz |

The mean signed change in onset error from bar 1 to 32 was −0.113 ms.
The estimated trend was +0.0073 ms/bar. No cumulative drift beyond the
test threshold, missing release or stale pitch was detected. Extending
the same check to 34 complete bars yielded 102 pulses and a maximum
corresponding first-to-last onset shift of 0.617 ms. The final partial
bar was excluded. The long-run result applies to 138 BPM only.

### Reopened Set

The operator saved Drift 138.als, switched Sets and reopened it. The
bridge read back a new Set instance at 138 BPM with playback stopped.
Geometric Bass still preceded Serum 2 on the same track. Device On was
on, Root was 39, Bend was −1.25 and Enable was off. The saved Set had
MPE enabled on both devices. No routing or control edits were needed.
To audition the recorded settings again, use Root 36, Bend +2 and
Enable on. The recording track is muted.

### Listening and scope

The operator heard a consistent groove throughout the run with no clicks
or stuck notes. The [M0.2 isolation test](../prototype/README.md#verified-repeat)
separately establishes independent pitch movement. The transport trace
gap above limits event-level claims across the live seek and edits.
Host bypass mid-note and longer tests at other tempos remain untested.

Offline regression suite at verification: 19 lab tests and 3 prototype
tests passed. Private Set files, WAVs and trace logs remain outside Git.
