# M0.1 edit and replay lab

This is a test fixture for issue #1. GB Probe takes the single C3 trigger
from Live, transposes it by -24, and formats note pairs on channel 1 for
Serum 2. It discards other MIDI, including bend. It has no playback clock.
Use only the specified note and edit only after its release. A transpose
change during a held note could send the release to the wrong pitch.

## Requirements

- Live Suite with Max for Live and a licensed Serum 2. Desktop tested with
  Live 12.4.17, bundled Max 9.1.5 and Xfer Serum 2 VST3 2.0.24 on Windows.
- Python 3.10 (tested 3.10.6), standard library only, for build, tests,
  monitoring and measurement. The included AMXD plays without Python.
- **Optional automation dependency** for the assisted run only:
  community ableton-live-mcp with its AbletonMCP Remote Script (bridge
  2.0.1, protocol 2 in this run). It calls Live's API for inspection,
  browser loading, clip creation, routing, recording and transport.
  No Extensions SDK setup, server or Remote Script is required for the
  manual loop. Live Set Save As, Max editing and Preview are manual.
  The bridge reported native_save_available=false. No UI automation
  or UI timing is needed.

## Recreate locally

1. From the repository root run `python lab/build.py` and
   `python -m unittest discover -s lab`. The build wraps the editable
   Max patch JSON in an unfrozen MIDI AMXD header and adds the trailing
   NUL. The checked-in AMXD is the baseline. Copy it to User Library
   under Presets/MIDI Effects. Use a fresh filename if protecting edits.
2. In a blank 120 BPM, 4/4 Set, put GB Probe directly before Serum 2
   VST3 on one MIDI track. Use the default sustained init sound and
   modest volume (Live normalized 0.55 here). Disarm the track.
   Leave all other sources silent and metronome off.
3. Make a one-bar Arrangement clip at 1.1.1. Add MIDI 60 (Live C3),
   velocity 80, starting half a beat in and lasting two beats.
   The assisted setup duplicated a Session clip to beat zero. Play
   Arrangement only, loop off. Save as Geometric Bass Lab.als outside Git.
4. For recording use a spare audio track with input Resampling, Monitor
   Off, muted and armed. This captures the main mix, so keep every other
   source silent. Do not route MIDI through this track. For a repeat use
   another empty capture track to preserve the first take.

## Run A, edit, run B

1. Run `python lab/monitor.py --seconds 30` before play. Start Arrangement
   recording from beat zero. Allow for count-in. Stop after bar one,
   disarm and save. Check for one pitch 36 at velocity 80 then 36 at 0.
   Confirm the note has ended before opening the editor. The probe sends
   no bend. If any external bend is active, return it to center first.
2. With transport stopped, right-click the **GB Probe** device title bar in Live and choose **Edit in Max**. Switch
   from Presentation to Patching Mode, unlock and edit the object
   `+ -24` to `+ -17`. Lock, enable Max Preview and replay from beat
   zero without recording. Listen for the higher note. Stop after release,
   save the device in Max (Ctrl+S), turn Preview off and close the editor.
   Keep the Set open. Repeat step 1 on an empty capture track. Expect 43
   then 43 at 0. The input clip should still be 60. Report any extra
   refresh needed. Restore -24 the same way to return to baseline.
3. Run `python lab/measure.py "path/to/take.wav"` for each take in
   Samples/Recorded. On this desktop, saving alone left both WAVs locked. Finish the
   two runs in the same Set, save with Ctrl+S, then use Ctrl+N to
   unload the lab Set before measuring. Reopen the saved lab for reuse. Keep recordings local.
   Expect about 65.4 and 98.0 Hz respectively (within 1 Hz for this
   sustained init sound). Confirm silence after release by listening.

The OSC /gb tap copies pitch and velocity just before midiformat to
127.0.0.1 UDP 17401. Use one probe and one listener. UTC and elapsed ms
are receiver timestamps. UDP may drop events. This is neither a downstream
channel monitor nor a sample clock. The WAV check examines up to 10 s of
the left channel, reports first crossing of 10% peak and the strongest
45–115 Hz component in a half-second Hann window 200 ms later. This is
a narrow check for two known notes, unsuitable for glide or MPE claims.
No external Max script is loaded. Script reload is deferred until one exists.

## Desktop evidence (2026-12-31)

Baseline source built on 5f17b41. Host versions and setup above.
The local Set lives under test-project beside the checkout.
The verified refresh sequence was stop after release, edit the transpose
in Max, audition with Preview, save in Max, disable Preview, close the
editor, seek to beat zero and replay. The saved Arrangement still contains
one MIDI 60 at beat 0.5 for 2 beats at velocity 80. The installed device
is now at -17. The Git artifact stays at -24 to reproduce run A.

For assisted recording, use separate muted audio tracks with Resampling
input and monitoring off. Arm just the destination, seek to beat zero,
enable Arrangement record and play. The immediate play response was
unconfirmed on both recordings. Check is_playing and song position
again before stopping. Confirm stopped, clear record mode and disarm.
The standard record_section shortcut aborted too early on this setup.

| Check | Result |
| --- | --- |
| Offline | Five standard-library tests passed, including binary export equality, OSC note and release decoding, malformed input, synthetic stereo PCM24 and silence. |
| Live | Confirmed track order GB Probe then Serum 2, Arrangement beats 0–4, seek to 0, play and stop. Set saved and path read back. |
| Probe A | UDP receiver observed 36/80 at 15:00:44.129 UTC and 36/0 at 15:00:45.129 UTC. Separate playback from the recording. Elapsed 1000 ms matches two beats at 120 BPM. |
| Capture A | Two record_section attempts returned Playback was not confirmed. Temporary tracks cleaned up. Direct Arrangement recording with a muted Resampling track worked after waiting for actual transport advance. Take at 09:59:31 local, 12.715 beats. WAV initially locked. Both captures measured after unloading the Set. |
| Preview and B | Operator completed Preview and save. User Library AMXD contains + -17. Replay with Preview off in the same Set and same track instance produced 43/80 at 15:11:34.515 UTC and 43/0 at 15:11:35.516 UTC (1000 ms monotonic). No reload or routing changes needed. Recorded to Lab Capture B at 10:11:29 local, 11.819 beats. |
| Listening | Preview steps completed by operator. Subjective pitch comparison not reported. No MPE or drift test in this lab. |

### Post-Serum measurements

Both local 48 kHz WAVs were referenced in the saved Set. Times are seconds
from file start on the left channel. First and last samples above 10% of
each take's peak delimit the signal for this check.

| Run | Expected Hz | Measured Hz | Peak dBFS | First | Last | Peak after 2 s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A, MIDI 36 | 65.41 | 65.4 | -22.80 | 0.2503 | 1.2572 | 0 |
| B, MIDI 43 | 98.00 | 98.0 | -22.85 | 0.2506 | 1.2574 | 0 |

Both pass the 1 Hz check. The audio moved seven semitones with the edit
and returned to silence in both takes. The two captures and MIDI traces
verify the lab loop only. No latency or sample-accuracy conclusion follows.
