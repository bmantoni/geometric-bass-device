# M1 sequencer integration spike

Issue #2, following the [v1 model](../model/README.md). Lab playback, live editing, groove recall, explicit script reload and normal-device output passed on the tested desktop. Keep the verified M0 device available for comparison.

## Build and test

From the repository root (Python 3.10 and Node 24, no packages):

~~~text
python sequencer/build.py
node --test model/*.test.js sequencer/*.test.js
python -m unittest discover -s sequencer
~~~

The builder reuses the M0 native transport and channel 2 output. It
generates GB Gestures.maxpat, the unfrozen GB Gestures.amxd and gb_m1.js.
Edit model/groove.js, model/example.json, sequencer/adapter.js and
sequencer/build.py, then rebuild. Copy the device **and gb_m1.js** to
the same User Library MIDI Effects directory. For testing, substitute
the generated GB Gesture Lab.amxd. The lab adds the M0 loopback trace.
Do not install the lab and normal devices in series.

## Data flow

V8 runs at initialization and on edits only. The editor accepts a
replacegroove message with a URI-encoded serialized groove as a single
symbol. The temporary −1/+1 controls change gesture b by a semitone.
Reset restores the example. The pitch curve, velocity and other gestures
are preserved when the note changes. A parameter-enabled pattr holds
the encoded JSON as a stored blob. No external preset file is intended.

The editor validates and compiles a full snapshot before changing Max
state. Rows go to an inactive range in a device-local coll. A final
message releases the held note, centers bend, invalidates the last tick
and selects the new length and offset. A valid edit can retrigger a
sounding note at the next scheduler update. Invalid edits produce no
new plan. The timing path runs from plugsync~ to indexed native lookup,
then to the MPE note and bend messages. A read outside a sounding window
is silence. Stop, disable, loop wrap and rewind request a release.

## Checks

- Offline: 8 model, 4 simulated V8 adapter and 2 graph/export tests pass.
  Adapter tests exercise outgoing messages with Node's VM. They cannot
  verify Max object creation, real-time scheduling or Live state restore.
- To reproduce the host checks, insert the lab effect before Serum 2 in a test Set,
  enable MPE in both menus, and check the initial slide note reads 36.
  Use the [M0 harness](../prototype/README.md) at 100 and 138 BPM.
  Verify velocity 96, attacks at 0.25, 1.20 and 3.70, a negative bend
  near −0.2 st at the second note midpoint and toward −2 st at its end.
  The M0 positive linear ramp audio thresholds do not apply here.
- During playback press +1. Verify the next slide uses note 37 while
  the pulses stay at 36. Check matched releases and center resets on
  edit, stop, disable and seek. Record the output and audition the edit.
- Save and reopen with slide note 37. Check the note display, trace and
  audio before resetting. Verify script refresh separately with a visible
  reversible label edit, starting with transport stopped. Record which
  reload action is needed on the installed host. Test the normal device
  without the trace helper. Leave issue #2 open until verified.


## First Live smoke test

On 2026-12-31, Live 12.4.17 loaded the cac04eb lab build and adjacent
gb_m1.js on an empty MIDI track before Serum 2 VST3. Device On and Enable
were on. A muted, beat-zero 120 BPM run produced eight attacks at MIDI 36,
velocity 96, eight matching releases and three negative slides. Each slide
had 168 nonzero updates reaching −1.986 st before release. All 504 bend
updates matched the ordered 960 PPQ plan, allowing skipped scheduler ticks.
Every release was followed by centered bend. The track was unmuted again
with playback stopped at beat zero.

For a steady take starting at beat zero, stop in a rest and run
`node lab/compare_gesture.js take.csv`. Append 37 for a take recorded
entirely after one +1 edit. The check compares pre-output messages, not
audio or timing. It requires a complete slide and does not support a
mid-take edit. Live showed Groove as a numeric parameter, so verify that
the encoded JSON actually survives save/reopen before relying on recall.

## Playback and live edit (original lab build)

Same desktop. Operator confirmed MPE in Live and Serum 2. On the 100 BPM
baseline, the timed CSV covers five attacks and two complete slides
(390 bend updates matched by compare_gesture.js). The WAV is longer.
At 138 BPM the operator pressed +1 during the second gesture and confirmed
the expected display and audible change. The pre-output trace shows 59
attacks, balanced releases and final center. At receiver time 38.641 s,
the sequence was note 36 off, center, note 37 on at velocity 96, bend
data 124/61. This followed bend 127/61 on the original note. A separate
ordered lookup against the compiled curve matched all 2762 nonzero
updates allowing skipped ticks and continuing through that handoff.
Subsequent complete bars had 36/37/36. This confirms the MIDI edit and
operator check, not audio measurements. Inspect raw WAVs with
`python lab/measure_gesture.py take.wav --bpm BPM --bars N --start SECONDS`
using the actual saved clip offset, especially after count-in.

Max logged a bad number warning for the encoded JSON during that edit.
The original lab build cannot be relied on for recall. The second build
uses pattr saved_object_attributes for parameter enablement and a stored
blob instead of setting parameter_enable in the object text. Its script
is unchanged. The revised build passed the recall test below.

## Recorded edit evidence

Both WAVs in the saved M1 Gestures Set were readable at 48 kHz. Read the
raw left channel with 120 ms Hann windows. Use these arguments with
lab/measure_gesture.py and the corresponding local WAV path:

- M1 Base 100: `--bpm 100 --bars 3 --start 0`
- M1 Edit 138: `--bpm 138 --bars 18 --start 0.672`. The clip starts
  1.5456 beats into the raw file, per LoopStart and warp markers.

| Take | Early slide (beat 1.38) | Late slide (beat 1.75) | First pulse |
| --- | ---: | ---: | ---: |
| 100 BPM, bars 1–3 | 64.75 Hz | 61.20 Hz | 65.10 Hz |
| 138 BPM, bars 1–12 | 64.70–64.75 Hz | 61.30–61.35 Hz | 65.10 Hz |
| 138 BPM, bars 14–18 | 68.55–68.60 Hz | 64.95–65.00 Hz | 65.10 Hz |

The operator confirmed hearing and seeing the expected edit. Excluding
the bar 13 handoff, early and late slide medians rose by approximately
99 cents. The first pulse stayed fixed and the late pulses across the
138 BPM take measured 64.95–65.15 Hz. Peak in the measured middle of
beat three was zero in all 21 bars. The first pulse is about 8 cents
below equal-tempered C at A440. Its cause has not been isolated.

The M0 timing detector counted 9/9 pulses at 100 BPM. The 138 BPM raw
recording contains a preroll note from 0.52375 to 0.676 s, with 4 ms of
tail across the saved start. The strict 18-bar detector therefore reports
55 rather than 54 segments. Running timing() on bars 2–18 with start
0.672 + 4 * 60/138 gives 51/51, including the live edit, with maximum
attack error 3.59 ms and release error 11.42 ms. Bar 13 had no gap
longer than the 10 ms grouping threshold inside the sliding gesture.

## Saved groove verification

Passed on Live 12.4.17 with GB Gesture Lab 02 (9cab9f4) and the adjacent
gb_m1.js before Serum 2 VST3. The operator clicked +1, saved M1 Recall.als,
switched Sets and reopened it. The display still showed slide note 37.
Live exposed only Device On and Enable. Both were on.

Before any further edits, the full decoded Groove stored in the Max device
blob matched model/example.json with only gesture b changed to MIDI 37.
The reopened 120 BPM trace contained three full 36/37/36 bars plus the
first two notes of the next bar. All 11 attacks used velocity 96 and
had matching releases followed by center. Only the four MIDI 37 notes
carried bends. All 672 nonzero updates followed the compiled plan,
168 per slide, reaching −1.986 st before release. Playback ended stopped.
This was a pre-output MIDI check, separate from the earlier audio captures.

Run these commands from the repo root using local paths to the saved
Set and the trace from its first playback. The read-only Set parser
assumes the Live 12.4 Max blob layout and one M1 instance.

~~~text
python lab/check_recall.py "M1 Recall.als" 37
node lab/compare_gesture.js m1recall.csv 37
python lab/check_groove.py m1recall.csv
~~~

## External script refresh

On Live 12.4.17 with bundled Max 9.1.5, **stop playback and load a fresh
instance** after changing the external script. Replaying an already loaded
instance did not apply the new default. Keep a saved copy of any edited
groove before replacing a device. A fresh instance starts with the script
defaults. This check does not establish hot reload or preservation of edits
when replacing the device.

For an isolated test use a temporary copy of the lab patch and point its
v8 object at a uniquely named copy of gb_m1.js before exporting. On a
muted spare MIDI track, trace the default pattern from beat zero. Stop,
change only the copy's example slide note from 36 to 38 and change its
display prefix. Replay, stop, then remove and reinsert that test instance
on the same track without reopening the Set. Compare each trace using
lab/compare_gesture.js with the expected slide note.

| 120 BPM test | Observed pattern | Matched bend updates |
| --- | --- | ---: |
| Before edit | 36, 36, 36 | 336 |
| Replay after file edit | 36, 36, 36 | 336 |
| Fresh instance after edit | 36, 38, 36 | 504 |

The result comes from channel messages. The display prefix was not used
as evidence. All three traces had balanced releases and center resets.
The test instance and both temporary files were removed. The installed
normal device and shared script were byte-identical to the repo files.

## Normal device check

GB Gestures.amxd and gb_m1.js were installed together, without replacing
the shared script. On the desktop, MPE is now enabled by default in Live
and Serum 2. On other systems check both settings. This check ran with Max Preview off.

At 120 BPM the clean signal path was GB Gestures directly before Serum 2
VST3 on track 1. No MIDI input clip, trace device or analyzer was present
during the test. The only exposed controls were Device On and Enable.
The Live track meter registered output, returned zero for all five checks
after disabling Enable, and showed output again after re-enabling and
seeking to beat 9.4. Live confirmed the seek at 9.4357 beats on readback.
Three checks after stopping showed zero. The Set was left stopped at
beat zero with Enable on.

These meter readings verify output and silence only. Pitch and timing
evidence comes from the recorded lab takes above. The earlier 4 ms
preroll tail and roughly 8-cent tuning difference remain observations
with no confirmed cause for the tuning difference.
