# GeoBass • M2.5

Two Max for Live devices for one MIDI track. Verified on a direct track and
in a single-chain Instrument Rack. Keep a copy of your Set before replacing earlier builds.

## Install

Use Live 12 Suite with Max for Live and a separate installation of Serum 2.
The lab baseline used Live 12.4.17, Max 9.1.5 and Serum 2 VST3 on Windows.
From the repository root run `python production/build.py` with Python 3.10+
or use a built GeoBass.zip. Merge its Presets folder into your Live User
Library. Keep each device alongside its matching JavaScript files.

| Folder under Presets | Files |
| --- | --- |
| MIDI Effects | GeoBass MIDI.amxd, geobass_engine.js, geobass_ui.js, geobass_receiver.js |
| Audio Effects | GeoBass Analyzer.amxd, geobass_sender.js, geobass_routes.js |

Reload the Set after updating both folders. Save your work before an update.
Live runs these files locally. Python is for building from source only.
AbletonMCP is optional for development. No bridge or extra MIDI track is needed
for the bass device. This package contains no synth or third-party sounds.

## Create the rack

1. On a MIDI track, place **GeoBass MIDI → Serum 2 → GeoBass Analyzer** in
   this order. Enable MPE in the Live device settings and Serum 2. Use a
   sustained patch with an MPE pitch bend range of ±48 semitones.
2. In GeoBass Analyzer choose your kick track under **Kick Source**. Check
   **Capture Tap**. Post FX is preferred for a new source when available.
   Keep Delay Compensation on and both Track Delays at zero.
3. With a regular kick on each quarter note, play and click Expand on
   GeoBass MIDI. Select a beat and allow one complete sequence to pass.
   Orange and blue show captured kick and bass left. Summing shows their
   sample-wise sum. Band buttons affect the heatmap and correlation only.
4. Select just those three devices and press Ctrl+G on Windows or Cmd+G
   on Mac. Name the single-chain Instrument Rack **GeoBass**. Save it to
   your User Library with the rack save button. Keep your rack preset private if
   it includes personal or proprietary synth settings.

## Reuse the rack

Drag GeoBass from your User Library onto a MIDI track. In a new Set,
expect **No Input** until you choose the kick. Select the new kick track
and check that Post FX and the kick meter respond. Save the Set to retain
the groove and routing. Reopening the same Set restored both in testing.

## Troubleshooting

- **MIDI only** means the optional analyzer is missing or in another
  container. Put one analyzer after the synth in the same rack chain.
- **Paired** means the link is present. Check both meters for actual signal.
  Choose No Input to disconnect the kick. Recheck the route after moving
  tracks or opening a preset in a different Set.
- **Stale** means no recent complete beat. Check transport, kick routing,
  transient level and steady quarter-note spacing. A previous capture is
  muted while editing. Wait for a fresh pass.
- This measures analyzer inputs. Later processing and mixer Track Delay
  can change the final mix. The heatmap is a guide, not an automatic
  correction. Red means cancellation, teal reinforcement and dark cells
  insufficient signal. The readings cover the entire selected beat.
