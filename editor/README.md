# GB Radial · issue #3

Dual-view audition build for Live 12.4.17 and bundled Max 9.1.5 on Windows.
The original dock rendered in Live. Its default Lab trace captured five notes
and two glides, each with 168 bends down to -1.986 st and a return to center.
The floating window and revised build still need host verification.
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
  Delete removes the selection. Example immediately replaces the entire bar.
- Drag a solid point outward for higher pitch or inward for lower pitch. Radius
  uses a nonlinear scale to give more room around zero. Bend is relative to Note.
  Pt cycles through points, + Pt splits the adjacent segment and - Pt removes
  an interior point. Point % sets its position within the gesture. Linear and
  Smooth change interpolation for the whole gesture.
- Drag a number vertically or click its minus/plus edges. Start and End are
  quarter beats from zero. The edge buttons adjust by 0.001 beat or 0.01 st.
  Playback uses 960 ticks per beat. Snap cycles through off, sixteenths and
  thirty-seconds for insertion and angular drags. Numerical edits remain free.
- A drag previews on screen and publishes once on release. Save the Live Set
  to keep the musical data. Selection and snap are temporary view settings.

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
