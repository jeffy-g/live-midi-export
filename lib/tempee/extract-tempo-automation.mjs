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
 * @file src/lib/tempee/extract-tempo-automation.mts
 */
import { exportLog } from "../core/logger.mjs";
import { isBezierCurve } from "../ableton/live-constants.mjs";
import { getGlobalTempoNode, getGlobalTempoAutomationRoots } from "../ableton/als-path.mjs";
import { createBezierRangeFactory2 } from "../ableton/live-cc-curve.mjs";
/**
 * @import { TempoEvent, TAbletonAls, TFloatEvent, TAutomationEnvelope } from "../../types/index.mts";
 * @typedef {[
 *   initialBpm: number,
 *   rawEvents: TFloatEvent[]
 * ]} TExtractRawTempoEventsRet
 */
/** @internal */
const DEBUG = 0;
/** @internal */
const debugLog = console.error;
/**
 * @param {TAbletonAls} als
 * @param {(msg: string) => void=} [logger]
 * @returns {[initialBpm: number, automationEnvlope: TAutomationEnvelope]}
 */
export const resolveGlobalTempoEnvelope = (als, logger) => {
  //! 1. Get initial tempo
  const tempoNode = getGlobalTempoNode(als);
  const initialBpm = +tempoNode.Manual.Value;
  //! 2. Get AutomationTarget.Id
  const automationId = +tempoNode.AutomationTarget.Id;
  logger && logger(`| > ℹ️  resolveGlobalTempoEnvelope - AutomationId: ${automationId}`);
  //! 3. Explore AutomationEnvelope
  //! PS: 2026/08/22 12:41:23 - Even if the tempo event is empty, the `AutomationEnvelope` element will always exist.
  const envlope = getGlobalTempoAutomationRoots(als).find((env) => +env.EnvelopeTarget.PointeeId.Value === automationId);
  return [initialBpm, envlope];
};
/**
 * Extract Raw TempoEvents
 *
 * @param {TAbletonAls} als
 * @returns {TExtractRawTempoEventsRet}
 * @internal
 */
const extRawTempos = (als) => {
  const [initialBpm, tempoEnv] = resolveGlobalTempoEnvelope(als, exportLog);
  DEBUG && debugLog("tempoEnv:", tempoEnv);
  //! Extract FloatEvent[] and put the initial tempo at the beginning
  const rawEvents = tempoEnv.Automation.Events.FloatEvent;
  DEBUG && debugLog("tempoEnv.Automation.Events:", tempoEnv.Automation.Events);
  //! DEVNOTE: 2025/6/16 5:49:50 - cc event series always has an event with time: `-63072000` at index 0, which seems dummy, so I'll ignore it.
  //! PS: 2026/08/22 12:41:23 - Even if the tempo event is empty,
  //! the index 0 `FloatEvent` element will always exist `<FloatEvent Id="0" Time="-63072000" Value="120" />` as-is.
  return [initialBpm, isa(rawEvents) ? rawEvents : [rawEvents]];
};
/** @internal */
const isa = Array.isArray;
/**
 * Make `TempoEvent`
 * ```
 * { time: 0, bpm: value }
 * ```
 * @param {number} value
 * @returns {TempoEvent}
 * @internal
 */
const _mkte = (value) => ({ time: 0, bpm: value });
/**
 * Extracts tempo automation events from Ableton LiveSet XML.
 *
 * + __`SPEC:`__ __Events with duplicate/same value are unprocessed__.
 *   + It was determined that retaining events with different time and the same value,
 *     such as the tempo event placed at the beginning of the clip in the arrangement view, makes clip extraction easier.
 *
 * @param {TAbletonAls} als
 * @param {number=} [stepsPerSegment=20]
 * @returns {TempoEvent[]} Array of tempo events.
 * @version 2.0 (2026/08/23)
 * ```
 * const tempoEvents = extractGlobalTempoEvents(alsJson as TAbletonAls);
 * ```
 */
export const extractGlobalTempoEvents = (als, stepsPerSegment = 20) => {
  var [initialBpm, rawFloatEvents] = extRawTempos(als);
  var floatEventsLen = rawFloatEvents.length;
  /** @type {TempoEvent[]} */
  var globalEvents = [
    _mkte(initialBpm),
  ];
  //! convert to sorted list of { time, bpm }
  for (let idx = 1, deadEnd = floatEventsLen - 1; idx < deadEnd; ) {
    let fevent = rawFloatEvents[idx++];
    let t1 = +fevent.Time;
    let v1 = +fevent.Value;
    if (isBezierCurve(fevent)) {
      do {
        let fevent2 = rawFloatEvents[idx++];
        let t2 = +fevent2.Time;
        let v2 = +fevent2.Value;
        // @ts-expect-error The fact that `fevent` is `Required<TFloatEvent>` is guaranteed by `isBezierCurve(fevent)`.
        let bezierfn = createBezierRangeFactory2(fevent, v1, v2);
        //! DEVNOTE: 2025/6/11 18:14:15 - implement bezier interpolation with stepsPerSegment
        for (let step = 0, beatWidth = t2 - t1; step < stepsPerSegment; ) {
          let delta = step++ / stepsPerSegment; //! 0…1
          globalEvents.push({ time: t1 + beatWidth * delta, bpm: bezierfn(delta) });
        }
        if (isBezierCurve(fevent2)) {
          fevent = fevent2;
          t1 = t2;
          v1 = v2;
          continue;
        }
        if (idx < floatEventsLen) globalEvents.push({ time: t2, bpm: v2 });
        break;
      } while (1);
      continue;
    }
    globalEvents.push({ time: t1, bpm: v1 });
  }
  DEBUG && debugLog(globalEvents);
  if (floatEventsLen > 1) {
    //! Last step: Add the last event
    let last = rawFloatEvents[floatEventsLen - 1];
    globalEvents.push({ time: +last.Time, bpm: +last.Value });
  }
  return globalEvents;
};