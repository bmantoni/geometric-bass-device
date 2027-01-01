# M2 input and passthrough lab · issue #4

GB Input Lab measures routing and passthrough. The separate beat link
experiment sends summaries to a composer diagnostic readout. Neither device
provides a calibrated phase display. Keep the M1 release separate.

## Setup

1. Use Python 3.10+ from the repository root. Run `python analyzer/build.py`
   and `python -m unittest discover -s analyzer`. The AMXD contains the same
   graph as the editable Max patch. Copy **GB Input Lab.amxd** and
   **gb_input_lab.js** together to User Library/Presets/Audio Effects.
2. Create `D:/dev/bass-device/m2-captures/` outside the checkout. For a
   different path edit the folder constant in the script before loading.
   Keep local audio, routing reports and Sets private.
3. Put the probe immediately after Serum 2 on the bass track. The two main
   channels go directly from plugin~ to plugout~. The four inputs feed
   meters and one interleaved float32 sfrecord~. Channels 3–4 have no
   connection to plugout~. There is no cross-device audio bus.
4. With transport stopped, change Inspect from 0 to 1 then back to 0.
   Read the newest inputs-*.json in the capture folder. Source is the
   **one-based** position of the desired track in the second input's
   available_routing_types list. Inspect again after setting Source. Tap is
   the one-based position in available_routing_channels. Select Post FX and
   inspect again to confirm. These numbers depend on the current Set.
   Zero sends no request. To disconnect, choose the listed No Input entry.
   Never automate these lab controls. Check the actual route after reopening.
5. Capture 0 → 1 opens a timestamped four-channel WAV and starts after a
   short file-open delay. It stops after about ten seconds or on return to 0.
   Reset Capture and Inspect to 0 before saving. Do not infer timing from
   capture start, UI, MIDI trace dates or controller round trips.

Live 12.4.17 with Max 9.1.5 exposed two stereo inputs via
[MaxDevice.audio_inputs](https://docs.cycling74.com/apiref/lom/maxdevice/).
The optional AbletonMCP generic device routing query returned no sidechain.
The device uses [DeviceIO](https://docs.cycling74.com/apiref/lom/deviceio/)
on input index 1 instead. Live offered Pre FX, Post FX and Post Mixer for
Kick 2. Post Mixer was initially selected. Post FX was set and read back.
The main pair's extra routing remained No Input. See also the
[Max for Live audio limitations](https://docs.cycling74.com/userguide/m4l/live_limitations/).

## Observations at 48 kHz, Focusrite USB ASIO, 512-sample I/O buffers

- **M2 Input Lab.als** at 120 BPM, GB Sequence Lab → Serum 2 → GB Input Lab
  with Kick 2 Post FX. A 479,744-frame recording had bass L/R peaks of
  0.488 and kick L/R peaks of 0.607. The left kick crossed 0.3 twenty times
  after a 25 ms quiet interval, exactly 24,000 samples apart. The bass
  had seven distinct attacks and long silent sections while the kick
  continued. This establishes independent inputs. It does not quantify
  Serum latency or imply oscillator phase lock.
- **Reference Set** at 120 BPM, two audio tracks, both faders down, same
  Session scene. Two probes in series on Ref bass both receive Ref kick
  Post FX. Across eight and twelve usable pulse pairs respectively, both
  probes measured the programmed +37 samples and +90 degrees at 125 Hz
  with zero measured residual. Matching the takes by kick only gave
  379,392 overlapping frames. Peak absolute differences were zero for
  both main channels with identical reference samples. This tests the
  first probe's passthrough in this configuration. No guarantee applies
  to other rates, buffers, routing, monitoring or plugin chains.

## Repeat the reference check

Run `python analyzer/measure.py render ../m2-captures --rate 48000` once
per sample rate. Existing files are protected. Generate matching-rate files
for each host rate. The left channels carry opposite polarity pulses and
the right channels carry gated sine waves. The test clips last four seconds.
Load ref-kick and ref-bass on separate audio tracks at 120 BPM. Keep both
track faders down. Route both probes as above. Start both captures before
launching the scene. Wait for the take to finish. In these examples A.wav
and B.wav stand for the files from the first and second probes.

~~~text
python analyzer/measure.py align A.wav
python analyzer/measure.py align B.wav
python analyzer/measure.py null A.wav B.wav
python analyzer/measure.py summary real-kick-and-bass.wav --threshold 0.3
~~~

The phase measurement uses a common window inside the sine gate. The
threshold summary is specific to this real kick and is not a general onset
detector. The null comparison aligns on the largest positive reference
pulse. Use matching clip passes and reject mismatched reference windows.
Offline fixture tests at 44.1, 48 and 96 kHz include a deliberate one-sample
error, kick leakage and a missing kick. Live checks cover 44.1 and 48 kHz.

## Repeat at 48 kHz and 256 samples

Live's log confirmed 256-sample input and output buffers. Both probes
reported Ref kick Post FX. The same M2 Reference Set yielded 13 and 15
complete pairs respectively. Every pulse lag measured 37 samples and
every 125 Hz phase difference measured +90 degrees (zero measured
residual). The common kick reference matched exactly across 382,208
overlapping frames. Peak absolute bass difference was zero on both sides.
This null applies to the first GB Input Lab in the clip test, not to
the Serum chain. The probes started at different times.

## Beat link experiment

Run `python analyzer/link.py` and `node --test analyzer/link.test.js`.
Install GB Beat Sender with gb_input_lab.js and gb_transmit.js in Audio
Effects. Install GB Beat Monitor with gb_receive.js for the audio test.
Install GB Radial Link with gb_receive.js and both current M1 scripts from
editor in MIDI Effects. In the development library the corrected sender
is **GB Beat Sender 04** with gb_send_v04.js. Avoid the initial unnumbered
local prototype. The local MIDI build uses copies named gb_m2link_ui.js
and gb_m2link_engine.js to avoid conflicts with older Sets.

- In the reference Set append Monitor then Sender on Ref bass. Add another
  Monitor on Ref kick as a negative control. On a spare MIDI track at zero
  fader level load GB Radial Link → Serum 2 → Sender. Route both senders
  to Ref kick Post FX as above, checking the list again after track changes.
- Fire the reference scene. Toggle LinkReport to 1 during playback and
  again after at least 2.25 seconds stopped. Reset to 0 between reports.
  Read link-*.json from the capture folder. Compare by source and epoch.
  The report holds up to 32 summaries. The display should mark data stale.
  Source and Tap set to zero leave existing routes unchanged.
- The sender records main left and kick left into a private four-second
  ring. A deferred poll reads behind the write head. Threshold crossings
  after quiet periods define candidate kicks, not guaranteed musical
  downbeats. Beats between 180 ms and 1.8 s carry the next onset sample,
  the ring's running sample index, sample rate, first bass threshold offset
  and 64 signed min/max pairs per input. This preserves extrema but does
  not convey sample-level phase. The index is local to the capture stream,
  not a Live PPQ position. Discontinuous or missing input needs more testing.
- A shared [control-message bus](https://docs.cycling74.com/reference/send/)
  carries the bounded summaries. The receiver checks the current parent,
  downstream device ID, frame age and sequence. Ambiguous senders invalidate
  the frame. The loop does not feed back into playback or scheduling.

### Findings in Live

The single-sender run delivered 15 contiguous intervals of 24,000 samples,
each with bass at +37. Each next-kick value matched the following frame's
first sample. Ref kick's monitor rejected all 15. The receiver expired the
last frame after stopping. In the first dual-sender run the message IDs
were correct but the underlying buffers shared audio. Both monitors saw
Serum. The fix assigns buffer~, record~ and the JS reader the same explicit
device-ID and load-epoch name before recording.

With two corrected senders at 48 kHz / 256, all 16 captured reference
frames retained +37 and all 11 frames sampled by the composer at report
time had distinct Serum-side data from the correct source, including rests.
Both streams had continuous 24,000-sample intervals and matching boundaries.
Reports were requested at different times. Measured message age was 1–5 ms
for reference frames and 2–79 ms for composer frames (10 of 11 at most 7 ms).
These wall-clock ages exclude onset detection, polling and drawing time.

### M2 Beat Link recall and isolation

At 48 kHz with 256-sample buffers, both senders reported Ref kick Post FX
after reopening. Inspect was toggled without reselecting Source or Tap.
During the first run the composer accepted 11 Serum intervals and ignored
11 foreign frames. The reference monitor accepted 16 and ignored 16. Every
reference interval was 24,000 samples with bass at +37 and contiguous
endpoints. Counts are snapshots taken at different times during playback.

Duplicate the Link test track in Live and set only the copied composer’s
Enable to zero. The duplicate kept its own receiver and sender IDs and
restored Ref kick Post FX. Its first ten intervals all had attack -1 (no
bass above threshold). The original still reported Serum attacks, and the
reference kept its +37 pulse. A gap between separate transport runs was
excluded when checking continuity.

Re-enable the duplicate and select No Input on its sender. After stale
expiry the next report delta was 30 messages received, 30 ignored and
zero accepted. Removing the duplicate’s sender produced another 28
received and 28 ignored. Both reports had live=false. The 24 retained
historical summaries were unchanged. After removing the temporary track,
another playback check returned 11 Serum and 16 reference frames, again
with +37 throughout the reference. This covers direct-track routing and
a disconnected sender after expiry. Rack nesting, track reordering and
instant invalidation during playback remain untested.

### 44.1 kHz, 256 samples and sample-rate reporting

Live 12.4.17, Focusrite USB ASIO, 120 BPM. Use the matching 44.1 kHz
reference files in scene 2 and keep the original 48 kHz clips in scene 1.
Both probes and both senders reported Ref kick Post FX. Keep playback
running until both ten-second recorders finish. A first pass stopped
during the last sine window and produced a spurious -0.715 degree residual.
The meter now rejects incomplete tones by comparing energy over 16 cycles.

On repeat, 11 and 15 usable pulse pairs all measured +37 samples. Every
phase reading was 90.000203 degrees, identical to the phase estimate from
the source fixture. Both main channels nulled over 341,504 overlapping
frames. These measurements apply to the two Input Lab probes on the audio
reference track. They do not measure Serum latency.

After switching the driver from 48 to 44.1 kHz, sender 02 labeled 22,050
sample intervals as 48 kHz because it inferred the rate from buffer metadata.
Sender 03 queries [dspstate~](https://docs.cycling74.com/reference/dspstate~/)
before reading the write index and discards partial beats on rate changes.
With 02 bypassed and 03 newly loaded at 44.1 kHz, the composer reported 12
Serum frames and the reference monitor reported 15 frames, all 22,050 samples
at 44,100 Hz. Reference offsets were all +37. Both streams had contiguous
boundaries and distinct senders.

### In-place return to 48 kHz with Sender 03

With transport stopped, change Live from 44.1 to 48 kHz, keep the 256-sample
I/O buffers, leave the Set and both senders loaded and fire scene 1 at
120 BPM. Compare the two LinkReport histories by sender ID and load epoch.
Both were unchanged across the switch. For both sources the last 44.1 kHz
frame was sequence 19 (22,050 samples) and the first 48 kHz frame was
sequence 20 (24,000 samples). The reports contained 11 new composer and
16 new reference frames with continuous boundaries within each run. Every
reference offset remained +37 samples. The receivers stayed isolated.

A separate pair of 48 kHz Input Lab recordings had 12 and 16 usable pairs.
Every pair measured +37 samples and +90 degrees. The stereo null peaked at
zero on both channels over 375,296 matching frames. This validates a rate
change between playback runs, not switching while audio is playing.

## Device latency differential test

Use M2 Beat Link 03 at 48 kHz, 256 samples, 120 BPM with the first
reference scene. Both track delays were zero in the saved Set. Run
`python analyzer/latency.py`. Install both generated control AMXDs
and gb_latency.js together in Audio Effects. Keep both faders down.
Record a baseline, then insert one control at a time at the beginning
of Ref bass before the two Input Lab probes. Use identical captures
and remove each control after measuring. The script records timing
property names and Live's device latency in the local capture directory.
No control changes the global compensation switch.

Both controls use delay~ 512 128 on L and R. Only GB Reported 128
[declares 128 samples](https://docs.cycling74.com/userguide/m4l/live_audiodevices/).
Live reported 0 and 128 samples respectively. At 125 Hz, 128 samples
at 48 kHz correspond to a 120 degree lag. Values below are differences
from the fixture's +37 samples and +90 degrees.

| Control | Pairs per probe | Residual samples | Phase residual | Stereo null overlap |
| --- | --- | --- | --- | --- |
| Baseline | 9 / 14 | 0 | 0° | 365,568 frames |
| GB Plain 128 | 12 / 16 | +128 | −120° | 379,136 frames |
| GB Reported 128 | 11 / 17 | 0 | 0° | 357,632 frames |

Peak stereo difference was zero in each probe comparison. The analyzer
observed compensation for this declared latency on the main path with
Ref kick Post FX. This does not establish behavior for arbitrary devices,
other taps, monitored inputs, or the separate mixer Track Delay control.
Neither the connected bridge nor the timing properties inspected via
LiveAPI exposed the mixer delay or global compensation switch for writing.

## Mixer Track Delay at the analyzer and Main

Live 12.4.17, M2 Beat Link 03, scene 1, 120 BPM, 48 kHz and 256 samples.
The user confirmed Delay Compensation on, Ref kick at zero and Ref bass
at +10.00 ms. The analyzer uses the kick Post FX sidechain.

- Two Ref bass probes measured 11 and 16 usable pairs. Every pair retained
  the fixture's 37-sample bass lag and 90 degree phase difference at 125 Hz.
  Both channels nulled over 377,344 frames. The reference receiver reported
  +37 on all 25 consecutive frames. The separate Serum receiver retained
  its own 30 frames.
- For a separate Main capture, first lower Main fully. Verify only Ref kick
  and Ref bass feed the test, set those two faders to unity, then run
  GB Input Lab on Main with no sidechain. Stop, lower the reference faders
  before restoring Main, and remove the temporary probe. Run
  `python analyzer/measure.py main <take.wav>` on that capture.
  The matched positive kick and negative bass impulses on Main L were
  517 samples apart on all 17 beats. The extra 480 samples match +10 ms.

The scope should identify the signals as measured at the analyzer inputs
and disclose that mixer Track Delay can change the relationship on Main.
Never infer a final-mix phase match from this tap alone. The test covers
positive delay on the bass path only. No timing correction is applied.

## Declared device latency with Delay Compensation off

Repeat scene 1 in M2 Beat Link 03 at 48 kHz / 256 samples. The user reset
both Track Delays to zero before disabling Options → Delay Compensation.
Both reference faders were down. Without the test effect the probes returned
11 and 15 usable pairs, all with +37 samples and +90 degrees. The stereo
null was exact over 383,488 frames.

Insert GB Reported 128 before the Ref bass probes. Live still reported 128
samples (2.667 ms). The two probes returned 12 and 16 usable pairs. Each
measured +165 samples and −30 degrees at 125 Hz, a change of +128 samples
and −120 degrees. The stereo null remained exact over 371,968 frames. All
25 reference beat summaries reported +165. A separate Main capture using
the mixer test procedure measured +165 samples on all 17 matched pairs.
The temporary effect and Main probe were removed and the faders restored.

Keep the same-track analyzer as the default workflow. Label the measurement
as analyzer input timing with the selected sidechain tap. Recommend enabling
Delay Compensation and keeping mixer Track Delays at zero for comparisons.
Avoid silently adjusting the displayed samples for reported device latency.
A separate routing track for final-mix checks remains an untested option.

## Musical integration with Kick 2 and Serum 2

In M2 Input Lab at 120 BPM, 48 kHz / 256, compensation enabled and an
eight-beat Arrangement loop, the lab chain was a linked radial editor
with MIDI trace → Serum 2 → GB Beat Sender 04. Kick 2 Post FX fed the
second stereo input. The previous composer was bypassed. The separate
GB Input Lab remained downstream. Only the local test copy contains the
user's groove. Setting the initial pattr restore attribute alone fell back
to the example, so the local lab engine initialized the saved sequence on
first load. The two-bar cycle has three gestures followed by a rest bar.

The first adaptive trigger identified the startup hit six samples earlier
in its transient than the next one. Sender 04 reanchors each candidate at
the first half-peak crossing in a local window from 1 ms before to 2 ms
after it at 48 kHz. This is a consistent reference for this kick, not a
universal onset definition. The receiver reported 15 contiguous intervals
of 24,000 samples including the next kick. All 1,396 pre-midiout messages
over four cycles matched the earlier 349-message cycle repeated four times
with timestamps excluded. All 12 attacks were released and bend centered.

To reproduce the comparison use receiver(True, trace=True) in link.py and
the lab MIDI trace helper. Start Capture on the sender with playback running
and trigger LinkReport on the composer mid-take. Reset switches to zero.
Run python analyzer/verify_frame.py with the take WAV and report JSON as
arguments. It matches both kick endpoints and all 256 signed extrema from
the left bass and kick channels against the four-channel recording. The
rest and sounding snapshots both matched exactly. Rest windows had zero
bass signal while the kick continued. In a second run, frame 38's first
absolute bass crossing above 0.01 was 4,027 samples (83.896 ms) after the
kick anchor. Repeated beats can match multiple locations. These comparisons
verify the summaries, not MIDI timestamp accuracy or oscillator phase.
The waveform preview uses full samples from disk, not the 64-bin link.

## Musical Link endurance and routing checks

Use M2 Musical Link at the same settings as above. Both MIDI tracks were
unarmed. Keep Kick 2 on Auto. With the bass track on Auto and kick Post FX,
start the MIDI trace before playback at zero. Run for at least 32 bars.
Toggle LinkReport roughly every 13 seconds to overlap the 32-frame histories.
Group by sender and epoch, deduplicate sequence numbers and exclude older
runs at gaps in the sample counter. Compare each end index and next kick
sample against the following start index and first sample.

Five reports covered 130 consecutive beats (55–184), each 24,000 samples,
with no missing sequence numbers or mismatched boundaries. The first 128
beats repeated the same eight bass offsets 16 times. Message age was 0–9 ms.
The trace continued through 17 two-bar cycles. All 5,933 messages matched
the previous 349-message cycle repeated 17 times, ignoring timestamps.
All 51 notes ended and bend returned to center. This checks event content
and frame continuity under normal playback load. It cannot measure MIDI
jitter or bound CPU cost in a busy Set.

Repeat the short simultaneous WAV and report check, changing one setting
at a time with playback stopped. Inspect the sender to confirm each tap.

| Bass monitoring | Kick tap | Consecutive beats | Kick peak | Bass peak |
| --- | --- | ---: | ---: | ---: |
| Off | Post FX | 16 | 0.607 | 0.488 |
| Auto | Post Mixer | 13 | 0.315 | 0.488 |

Both runs retained the Auto / Post FX pattern of first bass crossings
relative to each kick in samples. The repeating values were −1, 4027,
10747, 0, 0, −1, −1, −1. Here −1 means below threshold throughout and
0 means already sounding at the anchor. Each interval lasted 24,000
samples. Both snapshots matched the captured kick boundaries, bass
threshold offset and all 256 extrema. Post Mixer followed the kick fader.
Prefer Post FX so fader moves cannot drop the kick below the detector
threshold. Restore Auto and Post FX after the check.

## Playback seeks and scope limits

During another Auto / Post FX capture, seek to song time 1.4 beats while
playing. Compare the interior kick intervals in the WAV with LinkReport.
In this run frame 262 spanned 23,936 samples. The WAV showed the same
short interval from sample 113,606 to 137,542 at a 0.15 threshold. All
six following frames returned to 24,000 samples. The observed difference
of 64 samples is specific to this seek. The link follows captured audio
across a jump and can include material from both sides in one interval.
Exclude that interval from steady-state phase comparisons.

For issue #4 the supported result is timing at the analyzer inputs on
direct tracks under the tested settings. Keep the phase warning visible.
Detailed waveform rendering in the composer is separate work. The offline
preview uses local WAV data. Armed input monitoring, CPU saturation,
other kicks, negative Track Delay and arbitrary latency chains remain
unverified.
