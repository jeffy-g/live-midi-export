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
 * @file src/lib/tempee/apply-tempee-map.mts
 */
import type { TempoEvent } from "@jeffy-g/live-midi-types";
/**
 * Eliminates duplicate tempo events.
 *
 * @param {TempoEvent[]} tempoEvents - The array of tempo events to process. (__`length > 0`__)
 * @returns A new array with consecutive redundant tempo values removed.
 * @date 2025/7/24 1:43:10
 * @version 2.0
 */
export declare const compactTempoEvents: (tempoEvents: TempoEvent[]) => TempoEvent[];
/** @type {(alsGlobalTempoEvents: TempoEvent[]) => TempoEvent[]} */
export declare const handleElimination: (alsGlobalTempoEvents: TempoEvent[]) => TempoEvent[];
