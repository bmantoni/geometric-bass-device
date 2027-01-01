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

## Rack setup to verify in Live

Start on a direct track with exactly the composer, Serum and analyzer
in order. Select the three devices together and group them as one
Instrument Rack chain. Keep both Max devices inside the same chain.
Confirm the kick Post FX input after grouping. Save a test Set and reload.
Check a sounding beat and a rest. Duplicate the rack onto another track,
make the copy silent with its composer Enable off, and confirm separate
readouts. Disconnect the copied sidechain and check that its trace expires.
Until verified, use the direct-track setup for comparisons.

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
verifier checks. The installed analysis update still needs a fresh Live
pass covering display, performance, duplicate isolation and recall.
