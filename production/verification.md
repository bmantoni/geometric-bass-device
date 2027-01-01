# GeoBass production preview checks · issue #9

## Direct track

Production preview e92e296 in Live, using the two installed GeoBass devices
and no lab devices. Kick 2 x64 played a two-bar Arrangement loop at 120 BPM.
The bass chain was GeoBass MIDI → Serum 2 VST3 → GeoBass Analyzer.

- The user chose Kick. The analyzer selected Post FX automatically, the
  composer showed pairing, and the user confirmed waveforms and analysis.
- Playback produced signal with the analyzer enabled and bypassed. The
  original bass track's largest sampled Live meter value was 0.708 in
  both passes. A quieter temporary duplicate with the analyzer removed
  also produced signal in both passes. These are meter checks only.
  The M2 reference null tests are documented separately in the
  [analyzer lab](../analyzer/README.md).
- Rename Kick to Kick 2 and insert a temporary audio track before it.
  The user confirmed that both displays followed the new name and
  retained Post FX. Select the temporary track, then delete it.
  The user observed No Input on the analyzer and a paired composer
  waiting for a kick. Reselecting Kick 2 restored Post FX automatically
  and the scope recovered on playback. Both temporary tracks were removed.

## Remaining rack checks

Save the three-device chain as a GeoBass Instrument Rack preset. Verify
routing and musical state after reopening the Set, then load the saved
preset into a different Set and check routing, pairing and playback.
Keep the Set and Serum-containing rack local.
