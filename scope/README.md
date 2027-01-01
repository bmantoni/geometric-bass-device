# M2 floating scope lab · issue #5

Run `python scope/build.py` from the root. Copy GB Scope.amxd with
gb_scope_engine.js, gb_scope_ui.js and gb_scope_receive.js from scope/dist
to User Library/Presets/MIDI Effects. Use GB Scope Lab.amxd instead for
the optional loopback MIDI trace. Copy GB Scope In.amxd with gb_scope_input.js
and gb_scope_send.js to Audio Effects. Keep these separate from the earlier
[analyzer lab](../analyzer/README.md). No MCP server is needed for playback.

Put GB Scope → Serum 2 → GB Scope In on one direct bass track. Follow the
analyzer lab's Inspect, Source and Tap procedure for the second input.
Select kick Post FX and verify the route before playback. Use Delay
Compensation and zero Track Delay. Mixer offsets can be absent from the
analyzer even when audible on Main. Prefer a steady quarter-note kick on
the grid. Keep the phase warning visible.

Expand the composer, play and select a beat on the inner ring or select a
gesture. Allow one full sequence repeat after editing. Orange is kick left,
blue is bass left and green marks the selected MIDI span relative to the
beat grid. MIDI marks are guides. The actual kick anchor is a transient
crossing, which can differ from the grid. Both channels share the same
vertical scale. Click in the plot to zoom around a point, or use Full,
2x, 4x and 8x. The view uses up to 2,048 min/max pairs per channel, about
12 samples per pair at 48 kHz and 120 BPM. Zoom enlarges those bins.
It cannot resolve individual samples. During gesture edits the last complete waveform for that bar and beat
stays visible in muted colors. MIDI markers follow the edit. The previous
capture label remains until that beat is recaptured after release.
Stopping, losing the analyzer, changing source or changing the enabled
bar order clears the comparison.

**Overlay** shows the independent traces. **Summing** shows a lavender
trace of kick left plus bass left at their captured levels. The analyzer
adds each pair of signed samples before measuring display extrema, including
the next onset. No clipping or averaging is applied. All three traces
share one vertical scale per capture. Toggle instantly at the same zoom
to compare reinforcement and cancellation. This is a visual check at the
analyzer inputs. Mixer gains, Track Delay and downstream processing may
change the result at Main. The toggle has no effect on audio or MIDI.

Update the sender, receiver and UI scripts together and reload both
devices. The link now carries three envelopes in up to 48 chunks per beat.

The sender stamps the write position with transport PPQ and estimates the
nearest beat at the detected onset. Intervals outside a 0.1% tolerance
or changes in route are withheld. The receiver accepts only complete sets
of chunks for a validated summary. Scope data never drives the sequencer.
Missing frames expire. A stopped or disabled bar has no current waveform.

## Heatmap and correlation

Choose All, 20–60 Hz, 60–120 Hz or 120–250 Hz below the plot. The strip
follows zoom while the two readings summarize the entire beat in the
selected band. Red means cancellation and teal means reinforcement. Dark
cells have too little signal. Gray is close to neutral. The audio traces
remain full range. See [inside the scope](../docs/scope.md) for formulas,
window sizes and limits. Install the three matching scripts together.

For a detailed check start Capture during playback and request LinkReport
mid-take. Return both controls to zero. Run
`python scope/verify_analysis.py take.wav link.json` from the root.
The independent Python implementation compares the captured sample
boundaries, original overview, detailed envelopes, all band readings and
heat cells. Use an active beat as well as a rest.

## Instrument Rack setup

Start on a direct track with exactly the composer, Serum and analyzer
in order. Select the three devices together and group them as one
Instrument Rack chain. Keep both Max devices inside the same chain.
Confirm the kick Post FX input after grouping. Save a test Set and reload.
Check a sounding beat and a rest. Duplicate the rack onto another track,
make the copy silent with its composer Enable off, and confirm separate
readouts. Disconnect the copied sidechain and check that its trace expires.
This setup was verified on one chain in a saved Set. When loading a
preset into a different Set, check the kick source again. The test does
not cover moving the preset between Sets or using several rack chains.

## Initial host check

Live 12.4.17, 48 kHz / 256, 120 BPM, Kick 2 Post FX. Local versions
GB Scope Lab 01 and GB Scope In 01 used uniquely named scripts and a
private test sequence. The previous pair was bypassed. LinkReport recorded
17 complete 24,000-sample frames with 2,048 bins per channel, PPQ labels
1 through 7 then 0 twice, then 1. The final 64-bin summary matched the
four-channel WAV via verify_frame.py including bass crossing +4,027.
The detailed envelopes have separate automated packet and rendering tests.
Run `node --test scope/*.test.js` for those.

The user confirmed the integrated floating view, the retained previous
capture and the Summing/Overlay switch in Live. Separate checks below
cover the newer analysis build.

## Analysis verification

Known signals at 44.1, 48 and 96 kHz cover matching and inverted polarity,
unequal levels, quadrature delay and silence. A 36 Hz plus 180 Hz fixture
checks opposite interaction in low and high bands. A sign reversal checks
heatmap timing. Run `node --test scope/*.test.js`.

For five successive 24,000-sample windows in a recorded Kick 2 and Serum 2
pass, the offline JS measurements and the independent Python calculation
agreed over all 1,240 values within 5 × 10⁻¹². The fifth window was a rest.
In one sounding window energy changed by −13.23% at 20–60 Hz and +0.73%
at 60–120 Hz. These values describe the recorded analyzer inputs only.

An offline replay through the built sender and receiver in Node matched
all 12,288 extrema exactly and all 248 metrics within 5 × 10⁻¹² for one
of these beats. The test harness supplied samples from disk and simulated
Max messages. This does not establish timing or overhead inside Live.
Run `python -m unittest discover -s scope` for patch wiring, export and
verifier checks.

## Live analysis pass after Set recall

Live 12.4.17, M2 Scope, 120 BPM, 48 kHz, Kick 2 Post FX. After opening
a blank Set and reopening the test Set, Inspect confirmed the route.
The user confirmed the heatmap, band selector and correlation display
and heard clean playback. An original-track report contained 14 consecutive
24,000-sample intervals with the expected PPQ wrap and 2–7 ms spent on
analysis per beat (median 3 ms). This excludes transport and rendering.

Compare pre-midiout traces over whole bars from zero. Both the preceding
Summing version and the analysis version repeated the same 398 messages
for 11 complete bars (4,378 messages). Each run entered one more bar before
Stop. All 34 attacks had releases and final bend was centered. Message
times were excluded. Process CPU divided by elapsed time was 44.3% of one
logical core before and 41.8% after, over 18.2 and 19.0 seconds respectively.
These short whole-process samples show no obvious regression and cannot
establish a speedup, worst-case load or audio-thread deadlines.

A detailed JSON export stopped after 32,767 bytes with one Max file write.
Write in 8,192-character chunks. On a fresh copy at zero fader with the
composer enabled, LinkReport frame 12 matched all 12,288 signed extrema
of the simultaneous WAV exactly. The maximum absolute error across 248
analysis values was below 7 × 10⁻¹³. With only the copied composer disabled,
frame 33 matched the WAV exactly, including all unavailable markers.

Loading a duplicate after updating the external receiver script left the
original receiver with ID zero. The deferred frame handler now reinitializes
a missing identity or timer and still checks parent and device order.
Repeat by duplicating the bass track, lowering the copy's fader and setting
only its composer Enable to zero. Original receiver 16 accepted 11 sounding
frames from 15 and ignored 11. Copied receiver 32 accepted 16 frames from
33 with no bass above threshold and ignored 16. Both groups had 24,000
samples per beat and complete analysis. Reports were taken at different
points in playback.

With the copied composer back on, set only the copied analyzer to No Input
and verify by Inspect. Its next report after playback had live=false, no
analysis or detail, and 35 ignored out of 55 received including prior runs.
The 20 historical entries belonged to the earlier silent test. The original
had 11 new intervals with live=true. Remove the copy. The original then
reported 15 contiguous beats on Kick 2 Post FX. Frame 424 matched all
12,288 extrema exactly with maximum metric error below 2 × 10⁻¹².
The lab export fix and receiver recovery both ran on the original track.

## Instrument Rack recall and isolation

Live 12.4.17, M2 Scope Rack at 120 BPM and 48 kHz. Group GB Scope Lab 01,
Serum 2 and GB Scope In 01 into one Instrument Rack chain, save under a
new name, open a blank Set and reopen the rack Set. The serialized
composer state matched the direct-track Set byte for byte. Before changing
any routing, Inspect returned Kick 2 Post FX. Both devices were active,
the composer was enabled and the diagnostic switches were off.

The rack delivered 15 consecutive 24,000-sample intervals tagged 1–7,
0, 1–7 in the eight-beat loop. The analyzer and composer shared chain
parent 20. Receiver 16 accepted all 15 frames from sender 15. Compute
time per beat had a median of 4 ms and a startup maximum of 31 ms.
The trace contained seven complete 398-message bars. All 2,786 messages
matched the direct-track run in order, excluding timestamps. All 21 notes
were released and pitch bend returned to center.

Frame 15 matched the simultaneous WAV with zero error across 12,288
waveform extrema and a maximum absolute analysis error below 2 × 10⁻¹².
Its overview, detailed envelopes and all 248 analysis values also matched
the corresponding direct-track snapshot (frame 424) exactly.

On a temporary duplicate, Inspect confirmed Kick 2 Post FX. Lower only
the copied track fader and turn off its composer Enable. In the original
rack the receiver accepted 11 new frames from sender 15 and ignored 11.
The duplicate had a separate parent (23), receiver (24) and sender (25).
Across two runs it accepted 31 frames with no bass above threshold and
ignored all 31 foreign frames. A diagnostic report taken during frame 16
had its summary but no detail yet. The next report contained all 31
complete summaries, including 16. Frame 31 matched the silent-bass WAV
exactly for all 12,288 extrema and 248 unavailable markers. If a snapshot
lands mid-transfer, request LinkReport again while Capture is running.

Re-enable the copy and select No Input on its analyzer. Inspect confirmed
the disconnect. During playback the original received 14 new intervals.
The copy showed live=false with no detail or metrics and no new sequence
after 40. Remove the temporary duplicate and reset diagnostic switches.
The saved rack Set remained unchanged.
