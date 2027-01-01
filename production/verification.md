# GeoBass production checks · issue #9

## Direct track

Device build e92e296 in Live, using the two installed GeoBass devices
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

## Saved rack and Set

GeoBass Test.als and the local User Library preset GeoBass.adg were saved
from the same session. Live listed one rack chain with GeoBass MIDI,
Serum 2 and GeoBass Analyzer in order. Both Max devices and the composer
Enable switch were on. The preset appeared in Live's User Library browser.
All seven installed device and script files matched the local package.

Compare the decompressed XML locally. The preset's InstrumentBranchPreset
and the Set's InstrumentGroupDevice contain the MIDI effect, VST3 and
audio effect in the same order. The two Max file references point to the
production devices. There are no lab file references. Decode the hex text
before comparing the composer's Blob and the VST3 ProcessorState and
ControllerState. Each matched byte for byte across the two files.

For the analyzer's second MxDInRoutable, the Set targeted the track named
Kick 2 at Post FX. The preset retained the Kick 2 and Post FX display text
but the target was AudioIn/None. Use the actual host route when checking
a rack in another Set. Keep both files private.

## Set recall and fresh preset load

After reopening GeoBass Test.als the user confirmed that Kick 2 / Post FX
was restored and the scope worked during playback.

In another blank Set at 120 BPM, load Kick 2 on a track named Test Kick.
Load GeoBass.adg from the User Library on the second MIDI track, without
adding its devices separately. Live returned one chain containing GeoBass
MIDI, Serum 2 and GeoBass Analyzer in order. All three devices and the MIDI
Enable control were on. With an eight-beat quarter-note kick loop, both
tracks showed output before any manual routing in the new Set. The sampled
peak meters reached 0.845 on Test Kick and 0.708 on GeoBass. Track meters
do not establish sidechain selection.

The user confirmed that Kick Source initially showed No Input. Selecting
Test Kick automatically selected Post FX. The user verified waveforms,
heatmap and gesture editing during playback and then stopped transport.

The production receiver tests exercise two independent rack identities
on the same bus. The live two-rack isolation test used the [M2 lab pair](../scope/README.md#instrument-rack-recall-and-isolation).
The production check in Live used a second track without an analyzer.
