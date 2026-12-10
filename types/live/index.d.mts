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
 * @file src/types/live/index.mts
 * @summary Type definitions inferred from Ableton Live `.als` XML format.
 *
 * @description
 *  These definitions are based on reverse-engineering and observed data.
 *  ⚠️ There is no official specification from Ableton.
 *  Some values and enums (e.g. MpeSettings.ZoneType) are *inferred* and may not
 *  represent complete or final behavior.
 *
 *  Use at your own risk. If actual data contradicts these definitions,
 *  prefer the observed values.
 */
export type * from "./_internal/commons.mts";
export type * from "./automation/index.mts";
export type * from "./device/index.mts";
export type * from "./midi/index.mts";
export type * from "./project/index.mts";
export type * from "./routing/index.mts";
export type * from "./track/index.mts";
