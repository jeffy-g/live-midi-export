
# 🎛 live-midi-export

[![npm version](https://img.shields.io/npm/v/@jeffy-g/live-midi-export)](https://www.npmjs.com/package/@jeffy-g/live-midi-export)
[![License: Apache--2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![Code Style: Prettier](https://img.shields.io/badge/code_style-prettier-ff69b4.svg)](https://prettier.io/)
[![TypeScript](https://img.shields.io/badge/typed-TypeScript-blue?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

Extract MIDI clips from Ableton Live `.als` files
with **tempo automation**, **active-loop playback**, **MIDI envelope rendering**, and **metadata** —
via a fast CLI or a TypeScript API.

> **Development status:** This project is still under development, and some behavior may be unstable.

LME parses the XML extracted from `.als` files with **fxp-next**, an unpublished package created by **`jeffy-g`**.\
It is an independent parser designed to refine the parsing approach and improve performance compared with `fast-xml-parser`; it does not include `fast-xml-parser` code.

---

> ## Motivation

As a former hard rock and classic guitar player with intermediate piano skills, I've always been deeply fascinated by the rich resonance of acoustic piano.  
Even though I rarely play physically anymore, I still find great joy in programming MIDI data to capture that beautiful sound.

While using Ableton Live as my DAW of choice, I discovered a frustrating limitation: when exporting MIDI data from Live,  
the output is always locked to a fixed PPQ (Pulses Per Quarter Note) of 96, and worse yet, all tempo information is completely stripped from the exported files.

This felt like a serious creative constraint! The temporal nuances and tempo variations that bring musical expression to life were being lost in translation.

That's when I decided to take matters into my own hands. By reverse-engineering and analyzing Ableton Live's .als project files, I created this tool to export MIDI data with:

- **Arbitrary PPQ resolution** - No more being locked to 96 PPQ
- **Full tempo automation** - Preserve all tempo changes and musical timing
- **Complete musical expression** - Export your compositions exactly as you intended them

This tool bridges the gap between Ableton Live's powerful sequencing capabilities and the need for high-fidelity MIDI export,  
ensuring that your musical ideas retain their full expressive potential when shared or used in other contexts.

> ## ✨ Features

- Parse Ableton Live `.als` and extract notes, tempo automation, and MIDI envelopes
- Render linear and Bézier automation as Control Change, Pitch Bend, and Channel Pressure events
- Expand notes and rendered envelopes through the active Live clip and loop timeline
- Configure envelope rendering at `24..120Hz` from the CLI (`120Hz` default)
- Optionally reduce consecutive envelope values and redundant tempo events
- Apply **Tempee Burn** to note timing, envelope timing, and clip length
- Embed ALS name, author, version, export timestamp as MIDI meta (src/afx/midi-builder.mts)
- Batch export all clips/tracks via **Zedmee** (ZIP archive, src/afx/midi-clip-exporter.mts)
- Export a merged MIDI file with up to 16 tracks and the global tempo map
- Extensible exporter callbacks (add custom export logic)
- Fully typed, modular, and API-friendly (TypeScript strict mode)
- CLI & API: flexible options for output, logging, envelope rendering, and tempo handling

### 🎹 Why LME?

- **Resolved Clip Playback**: Export the active clip range, including Loop brace repetition and `StartRelative`.
- **Tempo Automation Aware**: LME preserves full tempo maps from ALS → SMF.  
  > ⚠️ Live’s built-in MIDI export ignores tempo automation (fixed tempo only).
- **MIDI Expression Envelopes**: Preserve CC, Pitch Bend, and Channel Pressure automation, including linear and Bézier segments.
- **Metadata Injection**: Source ALS info and traceability embedded as MIDI meta events.

---

> ## 🔧 Usage (CLI)

```bash
pnpm exec lme ./project.als \
  --outDir ./out \
  --pack \
  --applyTempee \
  --envelopeSamplingFrequency 120 \
  --eliminateEnvelopeEvents \
  --eliminateTempoEvents \
  --logEvents
```

| Long Option | Short Option | Description | Type | Default |
|-|-|-|-|-|
| **Input/Output Options**|||||
| `--include` | `-i` | Glob patterns to include for processing | `array` | <span style="color:#484a4f">unspecified</span> |
| `--exclude` | `-e` | Glob patterns to exclude from processing | `array` | <span style="color:#484a4f">unspecified</span> |
| `--outDir` | `-o` | Extracted midis out put directory. | `string` | `"./midi-out"` |
| `--dryRun` | `-D` | Analyze only; no files written | `boolean` | <span style="color:#484a4f">unspecified</span> |
| **Conversion and processing options**|||||
| `--ppq` | `-n` | Set pulses per quarter note (ticks per quarter). **Range: 96-1920** | `number` | `1920` |
| `--logEvents` | `-l` | Enable dump events | `boolean` | <span style="color:#484a4f">unspecified</span> |
| `--applyTempee` | `-a` | Bake real-time timing via tempo automation | `boolean` | <span style="color:#484a4f">unspecified</span> |
| `--dumpMidiJson` | `-m` | Dump MIDI JSON along with export | `boolean` | <span style="color:#484a4f">unspecified</span> |
| `--eliminateEnvelopeEvents` | `-c` | Remove redundant/duplicate envelope events (⚠️ see README for details) | `boolean` | <span style="color:#484a4f">unspecified</span> |
| `--eliminateTempoEvents` | `-t` | Eliminate duplicate Tempo events | `boolean` | <span style="color:#484a4f">unspecified</span> |
| `--envelopeSamplingFrequency` | `-x` | Set the sampling frequency in Hz used to render automation envelopes as MIDI events. **Range: 24-120** | `number` | `120` |
| `--clipMode` | `-M` | MIDI export clip mode. 'clip' = active clip timeline, 'origin' = source times and content length. | `string` | `"clip"` |
| `--pack` | `-z` | Export midi files as zipped data | `boolean` | <span style="color:#484a4f">unspecified</span> |
| `--alsObj` | `-j` | Output Live ALS Project data as json | `boolean` | <span style="color:#484a4f">unspecified</span> |
| `--mergeTracks` | `-g` | Merge all MIDI tracks and export as a single MIDI file | `boolean` | <span style="color:#484a4f">unspecified</span> |
| **Other options**|||||
| `--help` | `-h` | Show help | `boolean` | <span style="color:#484a4f">unspecified</span> |
| `--version` | `-v` | Show version number | `boolean` | <span style="color:#484a4f">unspecified</span> |
| `--quiet` | `-q` | suppress log output | `boolean` | <span style="color:#484a4f">unspecified</span> |
| `--parallel` | `-p` | Use parallel processing | `boolean` | <span style="color:#484a4f">unspecified</span> |
| `--withTimestamp` | `-T` | Enable timestamp in log line. | `boolean` | <span style="color:#484a4f">unspecified</span> |
| `--disableColors` | `-d` | Disable color font (for pipe etc) | `boolean` | <span style="color:#484a4f">unspecified</span> |
| `--showLiveColors` | `-C` | Print Ableton Live palette colors | `boolean` | <span style="color:#484a4f">unspecified</span> |
| `--useDashBoard` | `-B` | Use progress dashboard | `boolean` | <span style="color:#484a4f">unspecified</span> |
| `--logLines` | `-L` | Number of log lines to display. This controls the log lines in the progress dashboard. (`useDashBoard`) | `number` | `15` |
| `--init` |  | Configure ~/.lme/preference.json interactively | `boolean` | <span style="color:#484a4f">unspecified</span> |
| `--noEmoji` |  | Disable emoji in summary output | `boolean` | <span style="color:#484a4f">unspecified</span> |
| `--summary` | `-S` | Print export summary at the end. Accepts 'text' or 'json'. | `string` | `"text"` |
| `--hashScope` | `-H` | Hash scope for summary: 'mid' (.mid only), 'all' (all files), or 'none' (no hash) | `string` | `"all"` |
| `--logDetails` | `-G` | Controls the logging level for the ALS file parsing process. | `string` | `"none"` |

> ℹ️ **Timing Precision**  
> Use high resolution (**1920 PPQ**) for maximum accuracy.  
> Lower values (e.g., 96) reduce event timing resolution.

> ℹ️ **Envelope Sampling**
>
> Linear and Bézier automation is rendered at `120Hz` by default.
> The CLI accepts `24..120Hz` through `--envelopeSamplingFrequency`; lower values create fewer events. Direct API callers must provide a positive value.

> ℹ️ **Clip Modes**
>
> - `clip` (default) exports the active clip timeline. For looped clips, notes and rendered envelope events are expanded from Live's `LoopStart`, `LoopEnd`, and `StartRelative` playback range.
> - `origin` preserves source note/envelope times and derives the exported length from occupied content.
> - `--mergeTracks` always uses `clip` mode and keeps the global tempo map; Tempee Burn is not applied to merged output.

> ⚠️ **Envelope Events (`--eliminateEnvelopeEvents`)**
>
> This removes consecutive events whose values resolve to the same integer within each Control Change, Pitch Bend, or Channel Pressure stream. Do not use it when exporting MIDI for re-import into **Ableton Live**. It is intended for external playback/rendering tools (e.g. Domino, REAPER).

---


> ## 🧰 Usage (API)

```ts
import { MidiClipExporter } from "@jeffy-g/live-midi-export/afx/midi-clip-exporter";
import { getDefaultReader } from "@jeffy-g/live-midi-export/io/index";
import { setOutputRoot } from "@jeffy-g/live-midi-export/lib/core/utils";

setOutputRoot("./out");
const exporter = new MidiClipExporter(getDefaultReader());

const succeeded = await exporter.exportMidiClips("./project.als", {
  midiBuilderOptions: {
    ppq: 1920,
    clipMode: "clip",
    envelopeSamplingFrequency: 120,
    applyTempeeBurn: true,
    eliminateEnvelopeEvents: true,
    eliminateTempoEvents: true,
  },
});

if (!succeeded) throw new Error("MIDI export failed");
```

---


> ## 📖 Project Structure

- `src/afx/` : MIDI clip export logic, exporter base, Zedmee ZIP batch export
- `src/io/` : ALS readers and cross-environment file I/O
- `src/lib/ableton/` : clip playback and automation-envelope extraction
- `src/lib/midi/` : SMF parsing, writing, and MIDI utilities
- `src/lib/tempee/` : tempo-map extraction and Tempee timing conversion
- `src/tonejs/` : embedded MIDI object model and encoder
- `src/types/` : TypeScript type definitions

Full docs, examples, and latest updates:
👉 [GitHub Repository](https://github.com/jeffy-g/live-midi-export)

---

> ## 🏷 Version

- Current: **v2.1.0**
- Zedmee support introduced in: **v1.14.0**


### Embedded Vendor Notice

LME includes code derived from third-party projects, including [`@tonejs/midi`](https://github.com/Tonejs/Midi). See [THIRD-PARTY-LICENSES](THIRD-PARTY-LICENSES) for their copyright and license notices.

---

> ## 🪪 License

Apache License 2.0 – See [LICENSE](LICENSE) for details. Third-party components retain their respective licenses; see [THIRD-PARTY-LICENSES](THIRD-PARTY-LICENSES).
