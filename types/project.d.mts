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
 * @file src/types/project.mts
 */
import type * as LiveTypes from "@jeffy-g/live-midi-types";
import type { TMidiClip } from "./live/index.mts";
export * from "@jeffy-g/live-midi-types";
export declare type TMidiClipLoopData = Pick<TMidiClip, "CurrentStart" | "CurrentEnd" | "Loop">;
/**
 *
 */
export declare type TMidiClipEssential<GRawData = never> = LiveTypes.TClipSummary<LiveTypes.TMidiClipData<GRawData>>;
export declare type TMidiCLipWithLoop = LiveTypes.TMidiClipData<TMidiClipLoopData> & {
  totalEnvelopeCount: number;
};
/**
 * Extend **@jeffy-g/live-midi-types** `TClipSummary` for project use
 * @see {@link LiveTypes.TClipSummary TClipSummary}
 */
export declare type TMidiClipSummary = LiveTypes.TClipSummary<TMidiCLipWithLoop>;
/**
 * Extend **@jeffy-g/live-midi-types** `TMidiTrackInfo` for project use
 * @see {@link LiveTypes.TMidiTrackInfo TMidiTrackInfo}
 */
export declare type TMidiTrackInfo = LiveTypes.TMidiTrackInfo<TMidiCLipWithLoop>;
/**
 * Extend **@jeffy-g/live-midi-types** `TParsedAbletonLiveSet` for project use
 * @see {@link LiveTypes.TParsedAbletonLiveSet TParsedAbletonLiveSet}
 */
export declare type TAbletonLiveSet = LiveTypes.TParsedAbletonLiveSet<TMidiTrackInfo>;
