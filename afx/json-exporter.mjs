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
 * @file src/afx/json-exporter.mts
 * @description Dumps MIDI note/CC events into JSON
 */
import { normalizeName } from "./afx-utils.mjs";
import { ufsWriteFile } from "../io/index.mjs";
import { exportLog, isIOEnable } from "../lib/core/logger.mjs";
import {
  stringify,
  selectFromEnv,
} from "../lib/core/utils.mjs";
/**
 * @date 2026/10/04 21:40:45
 */
const disableWrite = selectFromEnv("LME_NOWRITE_EXPORT", (selected) => !!selected);
/** shorthand */
const floor = Math.floor;
/**
 * @template {object} GEvent
 * @param {readonly GEvent[]} events
 * @param {keyof GEvent} propName
 * @returns {Array<GEvent & { encodedValue: number }>}
 */
const encodeEventsValue = (events, propName) => {
  const eventsLen = events.length;
  const newEvents = Array(eventsLen);
  for (let idx = 0; idx < eventsLen; ) {
    const event = events[idx];
    newEvents[idx++] = { ...event, encodedValue: floor(event[propName]) };
  }
  return newEvents;
};
/** Prepare the clip dump once, preserving source fields and their JSON property order. */
const prepareClipJson = (clipInfo) => {
  const ccMap = {};
  const sourceCCMap = clipInfo.ccMap;
  for (const ccNumber in sourceCCMap) {
    ccMap[ccNumber] = encodeEventsValue(sourceCCMap[ccNumber], "value");
  }
  return {
    ...clipInfo,
    notes: encodeEventsValue(clipInfo.notes, "velocity"),
    ccMap,
    pitchBends: clipInfo.pitchBends && encodeEventsValue(clipInfo.pitchBends, "value"),
    channelPressures: clipInfo.channelPressures && encodeEventsValue(clipInfo.channelPressures, "value"),
    alsGlobalTempoEvents: undefined,
  };
};
/**
 * @import { TExporterCallback } from "../types/index.mts";
 */
/** @type {TExporterCallback} */
export const writeJsonFileExporter = (clipInfo, context) => {
  if (disableWrite) return;
  const mgr = context.zipEntryManager;
  //! `alsGlobalTempoEvents` is not used in this exporter, so we can ignore it.
  //! The dump data of `alsGlobalTempoEvents` can be viewed in [als name]-tempo.json.
  const json = stringify(prepareClipJson(clipInfo), null, 2);
  const normalizedClipName = normalizeName(clipInfo.clipName, clipInfo.originId);
  /**
   * ```
   * `${context.subDir}/${normalizedClipName}_cc-events.json`
   * ```
   */
  const relativeJsonPath = `${context.subDir}/${normalizedClipName}_cc-events.json`;
  let logMsg;
  if (mgr) {
    if (isIOEnable) logMsg = `📝  Add extra JSON to Zip Entry: ${clipInfo.clipName}_cc-events.json`;
    mgr.addEntry(relativeJsonPath, json);
  } else {
    const path = `${context.outputDir}/${relativeJsonPath}`;
    ufsWriteFile(path, json, `🐛 ufs::writeText - ${path}`, "utf8", { retries: 1 });
    if (isIOEnable) logMsg = `| 📝 JSON export scheduled: ${path}`;
  }
  isIOEnable && exportLog(logMsg);
};