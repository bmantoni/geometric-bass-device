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

## Initial host check

Live 12.4.17, 48 kHz / 256, 120 BPM, Kick 2 Post FX. Local versions
GB Scope Lab 01 and GB Scope In 01 used uniquely named scripts and a
private test sequence. The previous pair was bypassed. LinkReport recorded
17 complete 24,000-sample frames with 2,048 bins per channel, PPQ labels
1 through 7 then 0 twice, then 1. The final 64-bin summary matched the
four-channel WAV via verify_frame.py including bass crossing +4,027.
The detailed envelopes have separate automated packet and rendering tests.
Run `node --test scope/*.test.js` for those.

Pending checks include visual and audible editing in Live, detailed
capture comparison, timing and overhead, rack pairing, duplication,
disconnect and recall. Only direct-track use is under test so far.
