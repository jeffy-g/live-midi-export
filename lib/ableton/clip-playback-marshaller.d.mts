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
 * @file src/lib/ableton/clip-playback-marshaller.mts
 */
import type { LiveTypes, NoteEvent, TClipPlayback, TPlaybackRange } from "./types.mts";
export type TMidiClipTimelineSource = Pick<LiveTypes.TMidiClip, "CurrentStart" | "CurrentEnd" | "Loop">;
/**
 * @param {LiveTypes.TKeyTrack[]} keyTracks
 * @param {TClipPlayback | TPlaybackRange | number} clipPlayback
 * @returns
 */
export declare const computeNoteEventSize: (keyTracks: LiveTypes.TKeyTrack[], clipPlayback: TClipPlayback | TPlaybackRange | number) => number;
/**
 * @param {LiveTypes.TMidiClip} clip
 * @param {TClipPlayback | TPlaybackRange | number} clipPlayback
 */
export declare const adjustNoteEvents: (clip: LiveTypes.TMidiClip, clipPlayback: TClipPlayback | TPlaybackRange | number) => NoteEvent[];
/**
 * @param {TMidiClipTimelineSource} clip
 * @param {boolean} isOrigin
 * @returns {TClipPlayback | TPlaybackRange | number}
 */
export declare const calcClipPlayback: (clip: TMidiClipTimelineSource, isOrigin: boolean) => TClipPlayback | TPlaybackRange | number;
/**
 * Resolves the legacy tempo-window adjustment used by `clipMode="origin"`.
 *
 * Origin event times and content length do not depend on clip markers. The
 * Phantom Loop Shift calculation remains here only for tempo extraction.
 *
 * @param {TMidiClipTimelineSource} clip
 * @returns {number}
 */
export declare const resolveOriginTempoAdjustment: (clip: TMidiClipTimelineSource) => number;
