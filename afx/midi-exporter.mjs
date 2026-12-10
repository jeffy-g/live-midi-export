/*!
// Copyright jeffy-g 2025
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
*/
/**
 * @file src/afx/midi-exporter.mts
 * @description Writes a standard MIDI file from extracted clip data
 */
import { normalizeName } from "../afx/afx-utils.mjs";
import { setMetaDataTo, injectMetaData } from "./midi-builder.mjs";
import { encode } from "../lib/midi/encode-midi-project.mjs";
import { checkTrackLength } from "../lib/midi/midi-track-util.mjs";
import { ufsWriteFile } from "../io/index.mjs";
import { handleElimination } from "../lib/tempee/apply-tempee-map.mjs";
import { applyTempeeTo } from "../lib/tempee/index.mjs";
import { createClipTempoEvents } from "../lib/tempee/tempee-util.mjs";
import { selectFromEnv } from "../lib/core/utils.mjs";
/**
 * @import { TExporterCallback, IZedmeeZipEntryManager, IMetaTextEventsContainer, IMidiClipContainer, TMetaText, TTrackTextContainer } from "../types/index.mts"
 * @import { IExportContext, TempoEvent, TMidiTrackInfo } from "../types/index.mts"
 * @import { TAbletonLiveSetMidi } from "../lib/midi/encode-midi-project.mts"
 * @import { IMidiEncode } from "./midi-exporter.mts"
 */
/**
 * @date 2026/10/04 21:40:45
 */
const disableWrite = selectFromEnv("LME_NOWRITE_EXPORT", (selected) => !!selected);
/**
 * @this {IMidiEncode}
 * @param {Array<TMetaText<"time">>} textEvents
 */
function addTexts(textEvents) {
  const meta = this.meta;
  for (let idx = 0, textEventsLen = textEvents.length; idx < textEventsLen; ) {
    meta.push(textEvents[idx++]);
  }
}
/**
 * @template GThis
 * @return {GThis}
 */
function returnThis() {
  return this;
}
/**
 * Immediate encode from ALS Object
 *
 * @param clipInfo
 * @param context
 * @type {TExporterCallback}
 */
export const writeMidiFromAlsObject = (clipInfo, context) => {
  /**
   * ```
   * normalizeName(clipInfo.clipName, clipInfo.originId)
   * ```
   */
  const normalizedMidiFileName = normalizeName(clipInfo.clipName, clipInfo.originId);
  const buildOpt = context.midiBuilderOptions;
  //! DEVNOTE: 2026/09/29 07:28:48 - Since this is for exporting a single MIDI clip, setting the channel to `0` is fine.
  const channel = clipInfo.isPercussion ? 9 : 0;
  let tempoAutomation = createClipTempoEvents(clipInfo.alsGlobalTempoEvents, clipInfo.clipStartInBeats, clipInfo.adjustTimeOftempee, clipInfo.clipLength);
  if (buildOpt.applyTempeeBurn) {
    [clipInfo, tempoAutomation] = applyTempeeTo(clipInfo, tempoAutomation);
  } else if (buildOpt.eliminateTempoEvents) {
    tempoAutomation = handleElimination(tempoAutomation);
  }
  const alsMidiDocument = /** @type {any} */ ({
    alsName: context.alsBasename,
    tempoAutomation,
    ticksPerQuarter: buildOpt.ppq,
    tracks: [
      {
        channel,
        clips: {
          /* [clipInfo.id]: clipInfo */
        },
        meta: [],
        name: clipInfo.trackName,
      },
    ],
    meta: [],
    addTexts,
  });
  alsMidiDocument.tracks[0].clips[clipInfo.id] = clipInfo;
  setMetaDataTo(alsMidiDocument, clipInfo, context, void 0, true);
  injectMetaData(alsMidiDocument, {
    source: context.midiBuilderOptions.liveAppCodeName ?? "Unknown Live App",
  });
  const data = encode(alsMidiDocument, true);
  if (disableWrite) return;
  try {
    if (context.mode === "files") {
      return ufsWriteFile(`${context.outputDir}/${context.subDir}/${normalizedMidiFileName}.mid`, data, "Exported the MIDI clip");
    }
    try {
      const mgr = /** @type {IZedmeeZipEntryManager} */ (context.zipEntryManager);
      alsMidiDocument.toJSON = returnThis;
      alsMidiDocument.toArray = () => data;
      return mgr.addMidiFileEntry(alsMidiDocument, context, normalizedMidiFileName);
    } catch (/** @type {any} */ e) {
      console.error(`❌ Error adding MIDI file entry to zip: ${e.message}`);
    }
  } catch (e) {
    console.error(`💥 MIDI export failed(${normalizedMidiFileName}.mid):`, e instanceof Error ? e.stack : e);
  }
};
/**
 * @param {TMidiTrackInfo[]} trackInfos
 * @param {TempoEvent[]} tempoAutomation
 * @param {IExportContext} context
 * @returns {Uint8Array}
 * @throws {Error} If the number of input tracks exceeds __`16`__.
 * @date 2026/10/09 18:52:20
 */
export const buildMergedMidiFromAlsTracks = (trackInfos, tempoAutomation, context) => {
  //! check track length
  checkTrackLength(trackInfos);
  const buildOpt = context.midiBuilderOptions;
  if (buildOpt.eliminateTempoEvents) {
    tempoAutomation = handleElimination(tempoAutomation);
  }
  for (let idx = 0, channel = 0, trackInfosLen = trackInfos.length; idx < trackInfosLen; ) {
    const trackInfo = trackInfos[idx++];
    //! adjust channel (todo)
    if (trackInfo.channel !== 9) {
      if (channel === 9) channel++;
      trackInfo.channel = channel++;
    }
    /** @type {TTrackTextContainer} */ (trackInfo).addTexts = addTexts;
    const clips = trackInfo.clips;
    for (const uuid in clips) {
      const clip = clips[uuid];
      //! inject clip info to `Track` meta text event
      setMetaDataTo(/** @type {TTrackTextContainer} */ (trackInfo), clip, context);
    }
    /** @type {any} */ (trackInfo).addTexts = undefined;
  }
  const alsMidiDocument = /** @type {any} */ ({
    alsName: context.alsBasename,
    tempoAutomation,
    ticksPerQuarter: buildOpt.ppq,
    tracks: trackInfos,
    meta: [],
    addTexts,
  });
  //! So, these steps must be performed after `applyTempeeAsGlobal`!
  //! Inject metadata after tempo rewrite
  setMetaDataTo(alsMidiDocument, void 0, context);
  injectMetaData(alsMidiDocument, {
    source: buildOpt.liveAppCodeName ?? "Unknown Live App",
    songTitle: context.alsBasename,
  });
  return encode(alsMidiDocument);
};