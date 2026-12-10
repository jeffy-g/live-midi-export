/*!
// Copyright jeffy-g 2026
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
 * @file src/lib/ableton/types.mts
 */
export type * from "../../types/index.mts";
export type * as LiveTypes from "../../types/live.mjs";
export type { TBezierControlPoints } from "./live-cc-curve.mjs";
/**
 * Half-open range __`[start, end)`__
 *
 * ```
 * const start = loopItem.start;
 * const end = loopItem.end;
 * for (let idx = 0, Len = midiEvents.length; idx < Len) {
 *   const mEvent = midiEvents[idx++];
 *   const time = mEvent.time
 *   if (time >= start && time < end) { ... }
 * }
 * ```
 */
export type TPlaybackRange = {
  /**
   * Absolute source-time position (beat)
   */
  start: number;
  /**
   * Absolute source-time position (beat)
   */
  end: number;
};
export type TLoopBody = TPlaybackRange & {
  /**
   * explicitly stated that this is the total number of occurrences of the `body`.
   *
   * + A value greater than or equal to 1
   */
  repeat: number;
};
/**
 * Resolved source-time ranges played by a `AudioClip / MIDI` clip.
 */
export type TClipPlayback = {
  /**
   * __It always exists__.
   *
   * + Even in the case of `LoopOn(true)`, there is a case where the loop ends here,
   *   and in that case, there is no `body` or `tail`.
   */
  head: TPlaybackRange;
  /**
   * Complete Loop range played `repeat` times after `head`.
   */
  body?: TLoopBody;
  /**
   * Final partial Loop range played after the complete `body` occurrences.
   */
  tail?: TPlaybackRange;
};
