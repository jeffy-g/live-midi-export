# Changelog

## [2.1.0] - Unreleased

### 🚀 Features

- Export MIDI clips with active-loop playback, tempo automation, metadata, and rendered MIDI envelopes.
- Export standalone or merged MIDI with the direct encoder, optional tempo burn, and configurable PPQ.
- Preserve program changes, MIDI channels, pitch bend, and channel pressure events.
- Configure envelope sampling and optionally remove redundant envelope and tempo events.

### 🐛 Bug Fixes

- Initialize delayed envelope streams at time zero and omit empty envelope streams.
- Preserve clip-end timing in merged MIDI with a CC31 end anchor.
- Correct playback-range filtering and tempo-burn timing.

### 📚 License

- Release LME under Apache License 2.0; third-party components retain their respective licenses.
- Include third-party copyright and license notices in the package.

## Earlier project versions

The following entries describe earlier project versions; not every version listed was published to npm.

## [1.26.4] - 2026-08-02

### 🚀 Features

- *(exporter)* Expose clip mode in web options
- *(types)* Model sequencer clip slots
- *(types)* Extend Live tempo automation models

### 🐛 Bug Fixes

- *(midi)* Exclude events outside clip length

## [1.26.2] - 2026-07-29

### 🐛 Bug Fixes

- *(tempee)* Seed clip tempo ranges

## [1.26.1] - 2026-07-28

### 🐛 Bug Fixes

- *(cli)* Handle repeated output directory options
- *(ableton)* Sort known controller event ids
- *(midi)* Preserve clip length across players

### ⚡ Performance

- *(midi)* Streamline numeric SMF parser hot paths

## [1.26.0] - 2026-07-18

### 🚀 Features

- *(midi)* Add optimized numeric SMF parser

### 🐛 Bug Fixes

- *(ufs)* Configure Node ambient type definitions

### ⚡ Performance

- Cache repeated loop boundaries

## [1.25.2] - 2026-07-17

### 🐛 Bug Fixes

- *(compression)* Finalize split fflate integration

## [1.25.0] - 2026-07-16

### ⚡ Performance

- *(midi)* Optimize binary search hot path

## [1.24.9] - 2026-07-12

### 🐛 Bug Fixes

- Phantom dependency

## [1.24.8] - 2026-07-12

### 🚀 Features

- *(cli)* Limit parallel ALS exports

## [1.24.7] - 2026-07-12

### 🚀 Features

- *(fflate)* Add focused gunzip fallback

### 🐛 Bug Fixes

- *(export)* Preserve zip output as bytes

## [1.24.5] - 2026-07-11

### 🚀 Features

- *(fflate)* Add tiny synchronous gzip runtime

### ⚡ Performance

- *(io)* Select synchronous gzip backend

## [1.24.3] - 2026-07-11

### 🐛 Bug Fixes

- *(io)* Align browser fflate declarations with bundled module

## [1.24.1] - 2026-07-09

### 🐛 Bug Fixes

- *(io)* Bundle browser fflate fallback

## [1.24.0] - 2026-07-07

### 🚀 Features

- *(cli)* Add dashboard log direction toggle
- *(cli)* Add interactive preference prompts

### 🐛 Bug Fixes

- *(cli)* Preserve explicit flags over preferences
- *(logger)* Disable dashboard by default

## [1.23.3] - 2026-07-05

### 🚀 Features

- *(cli)* Add parse detail logging controls

## [1.23.2] - 2026-07-04

### 🐛 Bug Fixes

- *(cli)* Use UniversalFsError guard for preferences

### 🚀 Features

- *(cli)* Add preference file support

## [1.23.1] - 2026-07-04

### 🐛 Bug Fixes

- *(export)* Append origin ids to JSON event names

## [1.23.0] - 2026-07-03

### 🚀 Features

- *(parser)* Vendor fxp-next webpack parser bundle

## [1.22.2] - 2026-07-02

### 🚀 Features

- *(export)* Use origin ids in midi output names

## [1.22.1] - 2026-06-30

### 🐛 Bug Fixes

- *(cli)* Report export failures without summary fallback errors

## [1.22.0] - 2026-06-29

### 🚀 Features

- *(cli)* Customize help output and default midi export

## [1.20.23] - 2026-06-24

### 🚀 Features

- *(cli)* Print Ableton Live color palette

## [1.20.22] - 2026-06-24

### ⚡ Performance

- *(core)* Streamline internal identifier generation

## [1.20.18] - 2026-06-22

### ⚡ Performance

- *(parser)* Tune fxp-next parsing paths
- *(ableton)* Skip dummy event array copies

## [1.20.16] - 2026-06-22

### 🚀 Features

- *(live12)* Add initial Live 12.3 set support

### ⚡ Performance

- *(midi)* Streamline tempo event writes

## [1.20.15] - 2026-06-21

### 🐛 Bug Fixes

- Adapt fflate loading for fxp-next

### ⚡ Performance

- *(midi)* Optimize writer hot paths

## [1.20.11] - 2025-11-05

### 🐛 Bug Fixes

- *(midi-util)* Stabilize Live position rounding and clarify beats semantics

## [1.20.10] - 2025-11-05

### ⚡ Performance

- *(midi-util)* Skip redundant per-bucket sort in controller elimination

## [1.20.9] - 2025-11-04

### ⚡ Performance

- *(midi-util)* Add flatMap-free duplicate eliminator (Controller3)
- *(midi-util)* Tweak controller duplicate elimination; improve tsx-path perf notes

## [1.20.8] - 2025-11-04

### ⚡ Performance

- *(midi-util)* Speed up duplicate elimination; add template literal types

## [1.20.6] - 2025-11-03

### ⚡ Performance

- *(header)* Drop WeakMap, inline ppq; als×15 ~2013.0ms

## [1.20.4] - 2025-11-03

### ⚡ Performance

- *(tonejs)* Speed up encode + CC path; als×15 now ~2086.6ms (ppq=1920)

## [1.20.3] - 2025-11-03

### ⚡ Performance

- *(encode)* Cut allocations and add EOT; stabilize delta times

## [1.20.1] - 2025-11-03

### 🚀 Features

- *(summary)* Enrich export summary and CLI JSON output

## [1.20.0] - 2025-11-03

### 🚀 Features

- Update SMPTE frame rates and types
- Migrate MIDI event types to EEventTypes enum

### 🐛 Bug Fixes

- Adjust SMPTE frame rates in midi-parser and add ts-expect-error to Midi.mts
- *(midi-writer)* Correct sequencerSpecific size and align text meta length with UTF-8

### ⚡ Performance

- *(midi-writer)* Inline MTrk writing and remove temp track buffer
- *(io)* Prefer node:zlib gunzipSync on Node; fallback to fflate

## [1.19.1] - 2025-10-31

### 🚀 Features

- *(ufs)* Add exists function to check file/directory existence
- *(ufs)* Add extname and basename utility functions
- *(ufs)* Add dirname utility function

### ⚡ Performance

- *(midi)* Replace inefficient midi-file writer with custom implementation

## [1.18.4] - 2025-10-12

### 🐛 Bug Fixes

- *(core)* Make performanceNow safe with immediate fallback and async upgrade

### ⚡ Performance

- *(core)* Faster XML entity decode and timestamp formatting

## [1.18.3] - 2025-10-10

### 🐛 Bug Fixes

- *(fs)* Harden crawl and sha1 against transient file system errors
- *(midi)* Stabilize clip names for nameless clips to stop size/hash drift

## [1.18.2] - 2025-10-09

### 🐛 Bug Fixes

- *(core)* Remove top-level await for perf_hooks; enable downlevelIteration

## [1.18.0] - 2025-09-15

### 🚀 Features

- *(io)* Switch ALS XML parser to switch-based implementation

## [1.18.1] - 2025-09-08

### 🚀 Features

- Add tool function `getNumberStats`
- Use fxp-ts (改善中の fxp-ts を使ってみる、ただし bug あり)

### 🐛 Bug Fixes

- *(io)* Cast parser options to X2jOptions
- *(core)* Implement Deque.pop() and clear slot

## [1.17.37] - 2025-09-02

### 🐛 Bug Fixes

- *(tonejs)* Type-safe ControlChanges proxy; remove @ts-expect-error

## [1.17.32] - 2025-09-01

### 🚀 Features

- Add --withTimestamp CLI option for log output

## [1.17.30] - 2025-09-01

### 🚀 Features

- *(midi)* Improve sustain pedal handling in CC events

### 🐛 Bug Fixes

- *(midi)* Resolve clipStartInBeats and negative time issues

## [1.17.29] - 2025-08-30

### 🐛 Bug Fixes

- *(core)* Correct typo in toArray function name

## [1.17.26] - 2025-08-29

### 🚀 Features

- *(types)* Enhance Live 11 types for comprehensive routing and devices

## [1.17.25] - 2025-08-28

### 🚀 Features

- *(parser)* Implement track routing and MPE data extraction

## [1.17.24] - 2025-08-28

### 🚀 Features

- *(cli)* Add robust cursor cleanup on process exit
- *(cli)* Implement flicker-free progress bar rendering
- *(cli)* Add `--logLines` option to configure log display
- *(cli)* Make progress dashboard terminal-resize aware

## [1.17.23] - 2025-08-27

### 🚀 Features

- *(cli)* Improve path handling for glob patterns

## [1.17.21] - 2025-08-26

### 🚀 Features

- *(cli)* Replace progress bar with new ProgressDashboard

## [1.17.20] - 2025-08-25

### 🚀 Features

- Add progress bar
- *(cli)* Implement custom progress dashboard with ring buffer

## [1.17.19] - 2025-08-25

### 🚀 Features

- *(cli)* Add dry-run analysis mode
- *(cli)* Add project summary feature to dry-run mode

## [1.17.17] - 2025-08-23

### 🚀 Features

- Update include path for ALS samples
- Add runtime validation for CLI parameters

## [1.17.11] - 2025-08-22

### 🚀 Features

- Enhance MIDI metadata handling for individual tracks

## [1.17.10] - 2025-08-22

### 🚀 Features

- *(tonejs)* Support track text meta events
- Uncomment install_jstools and optimize track encoding

### 🐛 Bug Fixes

- Compute accurate clip length
- Private repo install

## [1.17.9] - 2025-08-20

### 🐛 Bug Fixes

- *(midi)* Ensure all notes off at end of merged MIDI tracks; enhance JSDoc
- *(midi)* Correct CC event timing by including clipStartInBeats

## [1.17.4] - 2025-08-19

### 🐛 Bug Fixes

- Patch_with_tag message problem

## [1.17.3] - 2025-08-18

### 🐛 Bug Fixes

- Tiny problem (type annotation)

## [1.14.0] - 2025-07-21

### 🚀 Features

- Implement ZedMeee (zipped MIDI export) functionality

## [1.13.0] - 2025-07-19

### 🚀 Features

- *(types)* Centralize project-specific type definitions
- *(cc)* Track known CC events within MIDI clips

## [1.12.2] - 2025-07-17

### 🚀 Features

- *(types)* Src/types/live11.mts - add live types

## [1.12.0] - 2025-07-16

### 🚀 Features

- Add AlsProjectBuilder for exporting Ableton Live projects as JSON

## [1.10.0] - 2025-07-15

### 🚀 Features

- Add @jeffy-g/live-midi-types
- Fesser の助言により、live-midi-types/src/ableton-colors.ts を追加

## [1.9.4] - 2025-07-15

### 🚀 Features

- *(midi-clip)* Introduce stable unique ID for MIDI clips

## [1.9.3] - 2025-07-14

### 🚀 Features

- Add disabled property to TMidiClipData and TMidiClip types

## [1.8.2] - 2025-07-07

### 🚀 Features

- Add new function `eliminateDuplicatesByController` and `eliminateDuplicatesByController2`

### 🐛 Bug Fixes

- Ppq がうまく適用されない場合があったが、修正 -> 一時的な code なので、のちに整理が必要

## [1.6.2] - 2025-07-03

### 🚀 Features

- Add option to eliminate duplicate MIDI CC events
- Add `eliminateDuplicateCCEvents` option to cli
- Add option to eliminate duplicate MIDI CC events and update documentation

## [1.5.11] - 2025-07-02

### 🐛 Bug Fixes

- NOT `inflateSync` MUST use `gunzipSync`

## [1.5.10] - 2025-07-02

### 🚀 Features

- Add `debugOptions` to `ExportContext` and migrate `logEvents` flag

## [1.5.7] - 2025-07-01

### 🚀 Features

- Added new utility functions to check directory existence and implement error handling.
- Add requirement - Web UI Annotation を表示/編集可能に

## [1.5.6] - 2025-07-01

### 🚀 Features

- MIDI_OUT_DEST のデフォルト出力ディレクトリを改善
- Added updateTarget method to MidiClipExporter and MidiFileWriter, and made the constructor arguments optional.

## [1.5.5] - 2025-07-01

### 🚀 Features

- MIDI_OUT_DEST を環境変数から取得するように変更し、エクスポート機能を改善
- MIDI_OUT_DEST を getOutputRoot に置き換え、出力ディレクトリの設定を改善
- CreateNoteEvents で無効なノートイベントをスキップするロジックを追加し、エラーハンドリングを改善

## [1.5.4] - 2025-06-30

### 🚀 Features

- 新しい MIDI プロジェクトタイプを追加 - TClipSummary, TClipEntry, TParsedLiveProject を定義
- Added clip name sanitization - used by JSON exporter and MIDI file writer

## [1.5.3] - 2025-06-30

### 🐛 Bug Fixes

- Update selected CC number state initialization and improve zoom button handlers
- Improve zoom functionality and clean up code in ClipDetailViewer component
- Adjust CC view height and background styling in ClipDetailViewer component
- Adjust CC view margin and styling in ClipDetailViewer component
- Update clip IDs and import new clip map for LiveMidiExportUI

## [1.5.2] - 2025-06-28

### 🚀 Features

- Implement ClipDetailViewer components and hooks for MIDI visualization

### 🐛 Bug Fixes

- UseSVGRealWidth hook now handles optional zoomX parameter and updates ClipDetailViewer accordingly

## [1.5.1] - 2025-06-28

### 🚀 Features

- Added new UI task suggestions
- Add StdButton component and integrate it into ClipDetailViewer for improved button styling
- Live MIDI Export UI 開発まとめを追加
- Added useSVGRealWidth hook to ClipDetailViewer to implement dynamic calculation of SVG width.

## [1.5.0] - 2025-06-27

### 🚀 Features

- Implement zoom functionality in ClipDetailViewer with UI enhancements and code organization

## [1.4.2] - 2025-06-26

### 🚀 Features

- Implement export logging function and enhance CLI for MIDI clip export
- 新しい Live MIDI Export UI を実装し、基本的な機能を追加

## [1.3.11] - 2025-06-25

### 🚀 Features

- Add new cli main "src/cli-main.mts"

## [1.3.10] - 2025-06-25

### 🐛 Bug Fixes

- Adjust negative start times in getComputedStartOf with fallback to 0

## [1.3.8] - 2025-06-23

### 🐛 Bug Fixes

- Did not apply `applyTempeeBurn`

## [1.3.5] - 2025-06-23

### 🚀 Features

- Add dummy CC#123 at clip end to align exported MIDI with Live timeline

### 🐛 Bug Fixes

- Strengthen isNoteEvents guard and improve CLI args handling

## [1.3.4] - 2025-06-21

### 🚀 Features

- Add dummy CC at end of track to align with clip length in Live

## [1.3.2] - 2025-06-20

### 🚀 Features

- Implement `setMetaDataTo` - src/write-midi-file.mts
- Implement `createUUID` - src/lib/midi-util.mts

## [1.3.1] - 2025-06-20

### 🚀 Features

- *(tempee)* Implement scaled time burn with baseTempee to fix tempo mismatch
- *(tempee)* Extract and unify tempo conversion logic into dedicated utils

## [1.3.0] - 2025-06-20

### 🚀 Features

- Src/write-midi-file.mts に暫定的に `tempee 焼きこみ` の実装 code を追加

## [1.2.3] - 2025-06-18

### 🐛 Bug Fixes

- Cc events simulated len is not match actual len

## [1.2.2] - 2025-06-18

### 🐛 Bug Fixes

- Correct timing offset in MIDI clip extraction with LoopStart and StartRelative

## [1.2.1] - 2025-06-18

### 🐛 Bug Fixes

- *(extractMidiClip)* AdjustTime に StartRelative を加味し CC/note timing を正確に補正

## [1.1.2] - 2025-06-15

### 🐛 Bug Fixes

- まだ更新されていない file を修正

## [1.1.0] - 2025-06-13

### 🚀 Features

- Added `beatsToLivePosition`

### 🐛 Bug Fixes

- *(midi)* MidiClip の配置位置補正を LoopStart 基準で修正

## [1.0.2] - 2025-06-11

### 🚀 Features

- Add `livePositionToBeats`, `getBeatNumber` by chatGPT
- Implement `isBezierCurve`

## [1.0.1] - 2025-06-10

### 🚀 Features

- Add module src/lib/dom.mts

## [1.0.0] - 2025-06-10

### 🐛 Bug Fixes

- ExpandCCCurveSegment の精度
- Could not done midi export process when tempo data assign
