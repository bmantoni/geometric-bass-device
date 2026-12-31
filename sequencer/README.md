# M1 sequencer integration spike

Issue #2, following the [v1 model](../model/README.md). The first MIDI smoke test passed. Audio and edit checks are pending. Keep the verified M0 device available for comparison.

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
- For the remaining checks, insert the lab effect before Serum 2 in a test Set,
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
is unchanged. Verify the new build by editing the slide, saving and
reopening before declaring persistence functional.
