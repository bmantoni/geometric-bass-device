# Inside the kick and bass scope

[Setup and host checks](../scope/README.md) · [Architecture decisions](architecture.md) · [Roadmap](https://github.com/bmantoni/geometric-bass-device/issues/8)

## One bass track, two Max for Live devices

~~~text
GB Scope ─── MIDI / MPE ──→ Serum 2 ── stereo ──→ GB Scope In ──→ bass output
    ↑                                                 ↑
    │                                      kick track Post FX
    └───── beat summaries and display data ────────────┘
~~~

**GB Scope** is the MIDI effect. The dock and floating editor share gesture
state, selection and previews. The [editor engine](../editor/engine.js)
compiles bars into two banks of event rows. Native Max objects follow Live
transport and switch banks. Closing the display, changing analysis bands or
removing the analyzer leaves MIDI sequencing independent of redraws.

**GB Scope In** is the audio effect. Its first stereo input connects directly
to the two main outputs. The second stereo input receives the user-selected
kick sidechain. Neither kick nor the computed sum enters the bass output.
The analyzer operates locally. Normal playback needs no MCP server, network
connection or Python process. Lab MIDI tracing and explicit diagnostic
recordings are optional. Keep Sets, samples, reports and presets private.

## From samples to one beat

1. Max writes bass left and kick left to a private four-second circular
   buffer. The device ID and load epoch distinguish instances. The stereo
   passthrough remains intact. The lab recorder can also capture all four
   inputs in one float32 WAV for verification.
2. A 40 ms poll pairs the write position with Live's song position (PPQ) and
   play state. Deferred JS reads 2,048 samples behind the writer. The active
   DSP sample rate comes from dspstate~. A rate change or long gap resets
   partial detection. The UI clock never sets the sample offset.
3. The [detector](../analyzer/gb_transmit.js) waits for 35 ms below an
   adaptive threshold and enforces a 180 ms retrigger gap. It anchors the
   candidate at the first half-peak crossing with a 0.015 floor. At 48 kHz
   the local search spans 1 ms before through 2 ms after the candidate.
   This is an estimate of a transient, not a general downbeat detector.
4. Two anchors close a beat. At 120 BPM and 48 kHz a steady quarter note
   spans 24,000 samples. The plotted arrays include sample 24,000 to show
   the next kick. Statistics use samples 0 through 23,999 to avoid counting
   that transient twice. A completed beat necessarily arrives after the
   next onset, plus polling, processing, message and drawing time.
5. The [sender](../scope/send.js) uses PPQ corrected for read lag to tag the
   nearest quarter note within 0.22 beats. It checks route continuity and
   rejects intervals differing from one quarter note by more than the larger
   of two samples and 0.1%. These checks target regular four-on-the-floor
   playback. A seek can still span unrelated material. Exclude the crossing
   beat from comparisons.

## What the graphics preserve

The sender computes bass, kick and their signed sample-by-sample sum before
reducing each to up to 2,048 signed minimum/maximum pairs. At 120 BPM and
48 kHz each slice contains about 12 samples. A short peak survives even if
it falls between pixel centers. Adding two independent maxima would invent
peaks whenever the maxima occurred at different instants.

The [floating canvas](../scope/view.js) draws the traces with MGraphics.
Overlay and Summing share one scale per frame, including headroom for peaks
above 1. Zoom enlarges existing bins. It cannot recover individual samples.
MIDI markers are grid positions. They need not coincide with audible attacks.
The cache uses enabled bar order and beat number. During an edit the old
capture stays muted until a complete replacement arrives for that same key.
Changing source, stopping, losing the link or changing bar order invalidates
the comparison.

## Reading the interference strip

All calculations use actual analyzer input levels. The waveform stays full
range. The band selector changes the heatmap and both numeric readings.
The strip follows horizontal zoom. The numbers always cover the whole beat.

For aligned sample vectors x and y, let A and B be their respective sums
of squares, and C the sum of pairwise products. [Analysis code](../scope/analysis.js)
uses the following quantities.

| Display | Formula | Interpretation |
| --- | --- | --- |
| Beat correlation | C / sqrt(A B) | Signed, zero-lag normalized dot product from −1 to +1. No time shifting or DC subtraction. |
| Sum energy | 100 × 2C / (A+B) | Percent change from the two separate energies added together. The actual sum has energy A+B+2C. |
| Heatmap | 2C / (A+B) in each local window | Red shows energy lost to cancellation, teal shows reinforcement, gray is near neutral. Dark cells indicate insufficient signal. |

For identical inputs the readings are +1 and +100%. Equal inverted inputs
give −1 and −100%. Invert one signal and reduce it to a quarter of the
other's amplitude and correlation stays −1 while the energy change becomes
about −47%. A negative value alone does not mean the result sounds worse.
A single broadband coefficient does not identify a unique phase angle,
frequency or delay. Separated hits can give a value near zero.

The four choices are full range, 20–60 Hz, 60–120 Hz and 120–250 Hz.
Each narrow view uses the same bilinear bandpass on both channels, run
forward and backward over the captured interval with 120 ms of zero tail.
The nominal edges are approximately −6 dB after both passes. Bands overlap
and their scores cannot be added. Filtering reduces timing precision and
can spread energy around transients, especially near boundaries.

Each strip contains 60 equally spaced window centers. Rectangular windows
are 20, 80, 48 and 24 ms respectively, clipped to the beat. If either
signal has RMS below 0.001 (−60 dBFS relative to unit amplitude), the
window or readout is unavailable. Color intensity follows the square root
of absolute interaction strength. A subdued strip denotes a previous capture.

## Control protocol

The [builder](../scope/build.py) connects Max send and receive objects on
`gb.scope.v1`. A deferred receiver validates control messages. There is no
cross-device audio bus or return path into the audio or MIDI scheduler.

| Message | Payload after parent ID, sender ID, epoch and sequence |
| --- | --- |
| `gbframe` | Rate, stream sample index, interval length, first bass crossing above 0.01, send timestamp, both kick endpoint values and 256 overview extrema |
| `gbgap` | Invalid grid or route. Clear the displayed capture. |
| `gbmetrics` | Compute time in ms and 248 values. Each band carries correlation, fractional energy change and 60 heat cells. The sentinel 2 means unavailable. |
| `gbwave` | Grid beat, escaped route label, bin count, zero-based offset and 256 values. Up to 48 chunks hold bass, kick and sum in that order. |

The parent is the immediate Live container. A direct track and a single
Instrument Rack chain have both passed [recall and isolation checks](../scope/README.md#instrument-rack-recall-and-isolation). The [receiver](../analyzer/gb_receive.js)
requires a downstream sender in that container. Duplicate tracks have separate
IDs. Two active senders in one container are ambiguous. Frames older than
one second are rejected. After two seconds without fresh frames the display
expires. The [assembler](../scope/receive.js) binds data to the accepted
identity and sequence, requires contiguous chunks, and forwards complete
traces to the popup. Missing metrics never stand in for measured silence.
LinkReport writes up to 32 summaries plus current detail on request.
Message age excludes detection time and drawing.

## Boundaries and evidence

Keep Delay Compensation on and mixer Track Delays at zero. The preferred
kick source is Post FX. The [reference tests](../analyzer/README.md) recovered
a known 37-sample lag and 90° tone offset at 44.1 and 48 kHz. A +10 ms bass
Track Delay at 48 kHz left 37 samples at the analyzer but produced 517 on
Main. Downstream processing, mixer levels and stereo summation can all
change what reaches the speakers. These are left-channel measurements at
the chosen taps. The scope cannot establish final-mix phase or control
Serum oscillator phase.

See [verification](../scope/README.md) for controlled checks. True sample
zoom, frozen comparisons and stereo/mono analysis remain on [issue #8](https://github.com/bmantoni/geometric-bass-device/issues/8).
