# GB Radial · issue #3

M1 release for Live 12.4.17 and bundled Max 9.1.5 on Windows.
The original dock rendered in Live. Its default Lab trace captured five notes
and two glides, each with 168 bends down to -1.986 st and a return to center.
In Live, the user confirmed that Expand opened the large ring and pitch graph,
and that resizing, closing and reopening worked. Saved Set recall passed for the edited one-bar example below.
For live drag and multi-bar results see [sequence recall](#sequence-lab-recall-in-live-12417). Host measurements used the Lab export. The standard export omits the UDP trace and passed offline graph checks.
Run `python editor/build.py` from the repository root with Python 3.10+.
Copy **GB Radial.amxd**, **gb_radial_ui.js** and **gb_radial_engine.js** together into
the User Library's Presets/MIDI Effects folder. Load the effect before Serum 2
on a MIDI track with MPE enabled and the same ±48 st range as [GB Gestures](../sequencer/README.md).
See the [script refresh procedure](../sequencer/README.md#external-script-refresh) when updating.
No analyzer or MCP server is required. The optional GB Radial Lab export adds
the existing local UDP trace for [lab checks](../lab/).

## Floating editor

Click **Expand** below Enable. The embedded Max subpatch opens at 900 × 700.
Drag a window edge to resize. Close the window using the title bar and click
Expand to bring it back. The dock remains editable. The pitch graph on the
right shows the selected gesture over its own duration. Drag a dot vertically
to change bend, or move an interior dot horizontally to change its timing.
The graph adjusts its vertical range after release.

One engine sends each committed groove to both canvases. Selection and snap
travel directly between views on a separate outlet and never publish notes.
The popup checks its window size every 120 ms while open. This task has no
connection to the sequencer. Closing the window leaves the device loaded.

## Playing the ring

- Read clockwise from twelve o'clock. The diamond corners mark quarter notes and
  select the first gesture starting in that beat. These references emit no MIDI.
- Click a colored arc to select it. Drag its body to move the whole gesture.
  Drag the hollow outer handles to trim either end. Neighbors and bar edges are hard limits.
- Click empty space on the ring to insert up to a quarter of a beat at MIDI 36.
  Use Delete gesture or Shift-click an arc to remove it. Example immediately
  replaces the selected bar.
- Drag a solid point outward for higher pitch or inward for lower pitch. Radius
  uses a nonlinear scale to give more room around zero. Bend is relative to Note.
  Pt cycles through points, + Pt splits the adjacent segment and - Pt removes
  an interior point. Point % sets its position within the gesture. Linear and
  Smooth change interpolation for the whole gesture.
- Drag a number vertically or click its minus/plus edges. Start and End are
  quarter beats from zero. The edge buttons adjust by 0.001 beat or 0.01 st.
  Playback uses 960 ticks per beat. Snap cycles through off, sixteenths and
  thirty-seconds for insertion and angular drags. Numerical edits remain free.
- While playing, a drag previews in both views and the MIDI plan at up to
  25 updates per second. Release commits the final position to the Set.
  Bends affect a sounding note. Onsets already passed and attack velocity
  become audible on the next attack. Changes to a skipped bar stay silent.
  Save the Live Set to retain the sequence. Selection, overlays and snap
  are temporary view settings.

## Bar sequence

Expand the device. Click Duplicate below the ring to append an independent
copy of the selected bar or + Blank to append four beats of silence.
The eight positions are an initial limit. Click a numbered button to edit
that bar (gold). The mint line marks the playing bar. The ring playhead
appears when its bar plays. Bar ON/OFF skips or restores the selected
bar without erasing it. One bar must remain enabled. Overlay shows the
other enabled curves in gray. Shift-click targets only the current bar.

Playback follows Live song position in 4/4. Enabled bars play in slot order,
then repeat. Changing the enabled set remaps the current transport position
immediately. A one-bar Live Arrangement loop repeats that same position,
so leave Live looping off or loop an entire sequence for audition.

The engine accepts old one-bar state and saves compact versioned sequences.
Each slot has its own cached plan. The inactive lookup bank receives only
changed rows before a swap. Stable slot, gesture and note identity keep a
held voice open through pitch and timing edits until it leaves the gate.
The playback clock, stop and rewind paths remain native Max. Preview messages
never write pattr. Release commits even when the last preview matched exactly.

## Verification

Run `node --test editor/*.test.js` with Node 24 and
`python -m unittest discover -s editor`. The tests simulate mouse events and
engine feedback, check export consistency and verify the independent clock paths.
They do not verify Max rendering. The playhead receives rate-limited PPQ and
the native sequencer still reads every available transport report.

For the Live check, start from a blank stopped 4/4 Set. Load GB Radial Lab
and Serum 2 on one track. Check the default short attack, sliding second
gesture, third-beat rest and late pulse. Compare a beat-zero trace with
`node lab/compare_gesture.js <capture.csv> 36`. Check the playhead at each beat.
Move and trim the slide, change its last point, add and delete a pulse in
the gap and try reconstructing the bar. Listen for timing changes, hanging
notes and bend reset during edits, zoom changes and stop/start. Save, reopen,
compare all edited values and audition again. Open and resize the window during playback, then close and reopen it.
Check edits in both directions, including the pitch graph and selection.
Record which edits felt easier
or harder and whether the geometry suggested a new variation.

With the floating window closed, the dual-view Lab build loaded ahead of
Serum 2 and matched the example for eight notes and three complete slides
(504 bend samples, -1.986 st minimum, releases and centers verified).
The local test copies use GB Radial Dual Lab.amxd and gb_radial_v2.js to
keep the first build intact. Only the UI filename reference differs.
## Dual-view editing in Live

The user confirmed synchronized views and audible changes to pitch and timing
while playing, with no audible glitches or stuck notes. A subsequent 120 BPM
Lab trace from beat zero contained 13 attacks at note 36, velocity 96, each
released and followed by centered bend. All four complete slides had 184 bend
events and reached -3.756 st versus -1.986 st in the example. Relative to the
first slide, two values in slide three differed by at most two 14-bit units.
The other slides matched exactly. Receiver timestamps put the slide onset
422-453 ms after the first attack and duration at 375-406 ms. These are
loopback observations, not sample-accurate timings.

## Saved Set recall

After a blank Set and reopening M1 Radial Recall.als, the user confirmed the
edited geometry and curve in both views. At 120 BPM from beat zero, the two
pre-midiout traces each contained 775 messages. All 13 notes, velocities,
releases and bend resets matched. Each of four glides retained 184 bend
events and reached -3.756 st. Of 736 bend values, 734 matched exactly. The
two differences were the same two outliers in the third pre-save glide
described above (about 1.17 cents each at ±48 st). All four post-reopen
glides matched the first pre-save glide exactly. Receiver timestamps for
note edges relative to the first attack of each bar differed by up to 32 ms
between takes. This verifies recall of the edited pattern at the MIDI output
of the lab graph. It does not establish sample timing or Serum audio fidelity.

## Sequence Lab baseline

The user found the radial workflow faster for their intended style of
composition. Feedback on release-only changes led to live drag previews.
The separate GB Sequence Lab.amxd installation uses gb_radial_v3.js and
gb_radial_seq_v3.js to preserve saved devices. On Live 12.4.17 at 120 BPM
before Serum 2, the unedited default passed the MIDI comparison with eight
notes, three slides, 504 bend samples and clean releases. This baseline
does not cover active drags or a multi-bar performance.

## Sequence Lab recall in Live 12.4.17

The user heard changes during dragging and confirmed sequencing, overlays,
Shift-click deletion and restored views. At 120 BPM in 4/4 with Live looping
beats 0–8, GB Sequence Lab fed Serum 2 alongside a separate Kick 2 track.
A read-only check of the saved Set found three gestures in enabled slot 1,
four with pitch curves in disabled slot 2 and none in enabled slot 3.
This gives one sounding bar followed by one bar of rest.

Capture from beat zero before and after reopening. Compare through the end
of two full cycles and exclude unmatched tails from different stop times.
All 698 channel messages matched in order and value, including 680 bend
events, six attacks, six releases and six bend resets. First attacks were
4 seconds apart in both traces. Relative note edges differed by up to 16 ms
at the loopback receiver. This tests MIDI recall, not sample-accurate timing.
The disabled slot was verified in saved data and was not re-enabled.
