# GeoBass

**Compose bass gestures, not bass notes.**

Draw gestures in a radial editor instead of placing notes in Ableton Live’s piano roll. GeoBass turns each gesture into a MIDI note with a pitch curve. In the same view, check the phase relationship between your bass synth and kick to see where they reinforce or cancel each other.

**[Download GeoBass v0.1.0 Alpha](https://github.com/bmantoni/geometric-bass-device/releases/download/v0.1.0/GeoBass.zip)** · [Release notes](https://github.com/bmantoni/geometric-bass-device/releases/tag/v0.1.0) · [Installation](#install-the-devices)

## Motivation

Conventional rolling and galloping basslines are already easy to create with a piano roll and Serum. This project focuses on the more organic, asymmetric, Zenon-influenced psytech approach, with longer sliding movements in the space between kicks, subtle pitch curves, intentional silence, and repeated four-beat motifs that evolve over time.

## Workflow

```mermaid
flowchart LR
    subgraph Bass["Bass track · GeoBass Instrument Rack"]
        MIDI["GeoBass MIDI<br/>Radial editor"] -->|MIDI + MPE| Synth["Serum 2"]
        Synth -->|Bass audio| Analyzer["GeoBass Analyzer"]
    end
    Kick["Kick track"] -->|Post FX sidechain| Analyzer
    Analyzer -->|Bass unchanged| Out["Track output"]
    Analyzer -. Waveforms and phase analysis .-> MIDI
    classDef editor fill:#143b37,stroke:#59e6bd,color:#f0fff9
    classDef audio fill:#18334d,stroke:#64c7ff,color:#f0f8ff
    classDef kick fill:#482b21,stroke:#ff9159,color:#fff5ee
    class MIDI editor
    class Analyzer audio
    class Kick kick
```

Serum 2 makes the sound. For MIDI sequencing, you only need **GeoBass MIDI** and your synth. Add **GeoBass Analyzer** after Serum to compare the bass with a kick on another track. The kick feeds the display only.

## Get started

You'll need **Ableton Live with Max for Live** and **Serum 2**. GeoBass has been tested on Windows with Live 12.4.17 Suite, Max 9.1.5 and Serum 2 VST3.

### Install the devices

1. Unzip `GeoBass.zip`. The download includes both devices and their supporting files.
2. Merge the extracted `Presets` folder into your **Live User Library**. Keep each Max device with its accompanying JavaScript files.
3. In Live's browser, search for **GeoBass MIDI** and **GeoBass Analyzer**.

If you prefer to build from source, run `python production/build.py` in the repository root with Python 3.10 or newer to create `production/dist/GeoBass.zip`.

### Set up a bass track

1. Create a MIDI track and add **GeoBass MIDI → Serum 2 → GeoBass Analyzer** in that order.
2. Enable MPE for Serum 2 in Live and in Serum itself. Set the MPE pitch bend range to **±48 semitones**. Start with a sustained bass sound so you can hear the slides.
3. In GeoBass Analyzer, choose your kick track under **Kick Source**. Check that **Capture Tap** shows **Post FX**. For the first pass, use a kick on every quarter note.
4. Start Live's transport and click **Expand** on GeoBass MIDI. Select a beat and let the sequence loop once to see the captured audio.

### Shape your first groove

One trip around the ring is a four-beat bar. Read clockwise from twelve o'clock. The four corners of the diamond mark the beats.

| Action | How to do it |
| --- | --- |
| Add a gesture | Click an empty part of the ring. Leave gaps for rests. |
| Change timing | Drag an arc to move it, or drag a hollow end handle to trim it. |
| Shape a slide | Drag a solid point outward to raise pitch or inward to lower it. Use the pitch graph for finer edits. |
| Delete a gesture | Shift-click the arc or select it and click **Delete gesture**. |
| Create a variation | Click **Duplicate**, then edit the copy. Select a numbered bar to edit it. **Bar OFF** skips it during playback. |

Try moving the first bass gesture closer to the kick while the loop plays. The MIDI markers follow your edit. The previous waveforms fade to gray until the next full capture of that beat.

### Read the scope

- **Overlay** shows the kick in orange and the bass in blue. **Summing** shows their combined waveform in lavender. Click the waveform to zoom in, or choose **Full** to see the whole beat.
- **Red** shows cancellation and **teal** shows reinforcement. Stronger color means a stronger interaction. Gray is near neutral. Dark sections have too little signal to measure.
- Choose **20–60 Hz** to focus on sub-bass. The heatmap and readings follow the selected band while the waveforms stay full range. **Beat correlation** measures how closely the signals move together. **Sum energy** shows how much energy they gain or lose when combined over the beat.

The scope measures the left channels at the analyzer inputs. Mixer Track Delay and later effects can change what you hear at the output. For timing comparisons, enable **Delay Compensation** and keep both tracks' **Track Delay** at zero.

### Save and reuse your rack

Select all three devices on the bass track and press **Ctrl+G** on Windows or **Cmd+G** on Mac. Name the Instrument Rack **GeoBass** and use its Save Preset button to save it in your User Library.

Reopening the same Live Set restores your groove and kick routing. When you drag the rack into a **new Set**, expect **No Input**. Choose that Set's kick track and check the kick meter.

## Roadmap

| Stage | Feature | Status | Issues |
| --- | --- | --- | --- |
| M0 · Integration | Play sliding bass gestures through Serum 2 on one track | Complete | [#1](https://github.com/bmantoni/geometric-bass-device/issues/1) |
| M1 · Composition | Draw pitch curves and sequence up to eight bars | Complete | [#2](https://github.com/bmantoni/geometric-bass-device/issues/2), [#3](https://github.com/bmantoni/geometric-bass-device/issues/3) |
| M2 · Waveforms | Compare kick and bass audio while editing gestures | Complete | [#4](https://github.com/bmantoni/geometric-bass-device/issues/4), [#5](https://github.com/bmantoni/geometric-bass-device/issues/5) |
| M2 · Audio analysis | Inspect cancellation, reinforcement and correlation by frequency band | Complete | [#8](https://github.com/bmantoni/geometric-bass-device/issues/8) |
| M2.5 · Packaging | Pick a kick by name and reuse the GeoBass rack across Sets | Complete | [#9](https://github.com/bmantoni/geometric-bass-device/issues/9) |
| M3 · Evolution | Transform gestures and morph grooves across bars | Planned | [#6](https://github.com/bmantoni/geometric-bass-device/issues/6) |
| Later · Analysis | Zoom to individual samples, freeze a reference and check stereo/mono compatibility | Exploring | [#8](https://github.com/bmantoni/geometric-bass-device/issues/8) |
| Later · Expression | Add MPE pressure and slide controls | Exploring | [#7](https://github.com/bmantoni/geometric-bass-device/issues/7) |
