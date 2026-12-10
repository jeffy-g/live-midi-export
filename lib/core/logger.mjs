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
 * @file src/lib/core/logger.mts
 */
import { eventsIs } from "@jeffy-g/live-midi-types";
import { beatsToLivePosition } from "../midi/midi-util.mjs";
import { noteNumberToNameMap, getControllerName } from "../ableton/live-constants.mjs";
import { isNode, getTimestamp, selectFromEnv } from "./utils.mjs";
/**
 * @import { IDebugLoggerOptions } from "./logger.d.mts";
 * @import { NoteEvent, ControlChangeEvent, TempoEvent } from "@jeffy-g/live-midi-types";
 */
let useDashboard = false;
let withTimestamp = false;
export const GRAY_LEVEL = 12;
export const TOP_LV_PREFIX = "| ";
let isDetails = 0;
/**
 * A flag indicating whether I/O logging is enabled or disabled.
 */
export let isIOEnable = 0;
/** @type {typeof import("./progress-dashboard-next.mjs").getSharedInstance=} */
let getSharedDashBoard;
/**
 * Updates the internal logger and toggles the Progress Dashboard usage.
 *
 * Dashboard logging is disabled by default and enabled only when
 * `opts.useDashboard` is explicitly set to `true`.
 *
 * @param {true=} [quiet] When `true`, silences logging (internal logger becomes inactive).
 *   `exportLog()`, `debugInfo()`, `debugWarn()` などは出力しません。
 *
 * @param {object} [opts] Optional logger options.
 * @param {boolean=} [opts.useDashboard] Force enable/disable the Progress Dashboard sink.
 *   Omit to keep the current dashboard setting.
 * @param {boolean=} [opts.withTimestamp] whether enable timestamp
 * @param {"all" | "none" | "parse"=} [opts.logDetails]
 *
 * @remarks
 * - In **browser** environments the dashboard is never enabled, even if `useDashboard: true`.
 * - The default dashboard setting is `false`; CLI users must opt in with `--useDashBoard`.
 * - This function may lazy-import the dashboard only when it will actually be used.
 *
 * @example
 * // Vitest: keep logs but disable the dashboard
 * updateLogger(false, { useDashboard: false });
 *
 * @example
 * // Local terminal: explicitly enable the dashboard
 * updateLogger(false, { useDashboard: true });
 *
 * @example
 * // Fully quiet (useful in noisy integration tests)
 * updateLogger(true);
 *
 * @since 1.17.22
 */
export function updateLogger(quiet, opts = {}) {
  if (quiet) logger = void 0;
  else logger = console;
  useDashboard = opts.useDashboard === true;
  withTimestamp = opts.withTimestamp === true;
  /* if (opts.logDetails) */ {
    let flag = 0;
    switch (opts.logDetails) {
      case "parse":
        flag = 1;
        break;
      case "all":
        flag = 0b11;
        break;
      default:
        break;
    }
    isDetails = flag & 1;
    isIOEnable = flag & 2;
  }
  if (isNode && useDashboard && !getSharedDashBoard) {
    import(/* @vite-ignore */ /* webpackIgnore: true */ "./progress-dashboard-next.mjs").then((mod) => {
      getSharedDashBoard = mod.getSharedInstance;
    });
  }
}
/**
 * The current logger object used internally for output.
 *
 * Defaults to the global `console`, but can be overridden by `updateLogger()` to suppress output.
 * All logging within the module should use this object instead of directly using `console`,
 * so that logging behavior can be dynamically controlled (e.g. silenced in test environments).
 *
 * @example
 * logger.log("Hello"); // Uses console.log or a no-op, depending on current logger state
 * @type {Console=}
 */
let logger;
/**
 * Whether logging is enabled or disabled.
 */
export const isLoggable = () => !!logger;
/**
 * create custom logger from console object
 * @param {IDebugLoggerOptions} params
 * ```ts
 * const logger = createDebugLogger({
 *   prompt: "%c[AssetsExtras] %s",
 *   promptStyle: "background: silver; color: blue"
 * });
 * ```
 * @version 1.1 add color support
 * @version 1.2 support extra args
 * @version 1.3 fix log location problem
 * @version 2.0 migrate parameters as object
 */
export const createDebugLogger = ({ prompt, enabled = true, promptStyle, extraArgs = [] }) => {
  if (enabled) {
    /** @type {unknown[]} */
    let params = [prompt];
    if (promptStyle && promptStyle.length) {
      params[0] = "%c" + prompt;
      params.push(promptStyle);
    }
    if (extraArgs.length) {
      params.push(...extraArgs);
    }
    return console.log.bind(console, ...params);
  } else {
    return () => {};
  }
};
updateLogger();
/**
 * Available via **`CLI`** and **`Web`**.
 *
 * Print log message for midi clip export process.
 *
 * **`CAVEAT:`** This logger is **`NOT INTENDED FOR STANDALONE USE`**.
 *
 * + TIP: if need blank line use `exportLog()`
 *
 * @param {string=} logMessage Log message to output.
 * @param {number=} _force Even if the `logDetails` option is set to "none", there is a flag to force logging.
 */
export function exportLog(logMessage, _force = 0) {
  if (!logger || (!_force && !isDetails)) return;
  logMessage ??= "";
  const timestamp = withTimestamp ? `[${getTimestamp()}] `.blue : "";
  if (logMessage.includes("\n")) {
    const suffix = timestamp.length === 0 ? "\n" : "\n               ";
    let combined = "";
    let idx = 0,
      lines = logMessage.split("\n"),
      lineLen = lines.length;
    for (; idx < lineLen; ) {
      if (idx < lineLen - 1) {
        combined += lines[idx++] + suffix;
      } else combined += lines[idx++];
    }
    logMessage = timestamp + combined;
  } else {
    logMessage = timestamp + logMessage;
  }
  if (useDashboard && getSharedDashBoard) {
    getSharedDashBoard()?.pushLog?.(logMessage);
  } else {
    logger.log(logMessage);
  }
}
/**
 * NOTE: Output only if the environment variable `DEBUG_WARN` is truthy
 *
 * @param {string} message
 * @param {unknown[]} args
 */
export function debugWarn(message, ...args) {
  if (!logger) return;
  if (selectFromEnv("DEBUG_WARN")) {
    logger.warn(`[debugWarn] ${message}`, ...args);
  }
}
/**
 * NOTE: Output only if the environment variable `DEBUG_INFO` is truthy
 * @param {string} tag
 * @param {unknown[]} args
 */
export function debugInfo(tag, ...args) {
  if (!logger) return;
  if (selectFromEnv("DEBUG_INFO")) {
    logger.log(`[debug:${tag}]`, ...args);
  }
}
/** @type {(midi: TMidiClipSummary, ordinal: number) => void} */
export const logMidiSummary = (midi, ordinal) => {
  isLoggable() &&
    exportLog(`\
| - - > 📌 Clip #${ordinal}, startInBeats: ${midi.clipStartInBeats}
| - - >   name : ${midi.clipName.green} (Id=${midi.originId})
| - - >   Notes: ${(midi.notes.length + "").cyan}
| - - >   Envelopes: ${(midi.totalEnvelopeCount + "").cyan}`);
};
/** @type {(midiTrackName: unknown, midiClipsLen: unknown) => void} */
export const logMidiTrackSummary = (midiTrackName, midiClipsLen) => {
  isLoggable() && exportLog(`| > 🎛️  Enter MidiTrack: "${midiTrackName}" has ${midiClipsLen} MidiClips.`);
};
/** @type {(eventName: string, size: number, nest?: string) => void} */
export const logEventReduced = (eventName, size, nest = "") => {
  isLoggable() && exportLog(`| ${nest}> ℹ️  Live Event Elimination(${eventName} events): reduced events: ${size}`);
};
/** @type {(time: number) => string} */
const convertTimeTo = (time) => beatsToLivePosition(time);
export function dumpEvents(events) {
  if (!logger) return;
  let tableObj;
  if (eventsIs(events, "tempo")) {
    tableObj = events.map((e) => ({
      position: convertTimeTo(e.time),
      bpm: e.bpm,
    }));
  } else {
    if (eventsIs(events, "note")) {
      tableObj = events.map((e) => ({
        position: convertTimeTo(e.time),
        note: noteNumberToNameMap[e.pitch],
        velocity: e.velocity,
        duration: e.duration,
      }));
    } else {
      tableObj = events.map((e) => ({
        position: convertTimeTo(e.time),
        controller: getControllerName(e.controller),
        value: e.value,
      }));
    }
  }
  logger.table(tableObj);
}