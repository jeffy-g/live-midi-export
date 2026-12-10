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
 * @file src/lib/ableton/shims.mts
 */
import { extractMidiClip as EMC } from "./extract-midi-clip.mjs";
/**
 * Instrumented version of `extractMidiClip`.
 *
 *  + The entity is wrapped in `inspect.decorateFunction(extractMidiClip, time)` to
 *   add side effects such as logging/instrumentation. The type signature is an exact match with the original.
 *
 * @see {@link EMC extractMidiClip}
 * @remarks If you want to disable side effects in production, please import the original module directly.
 */
export declare const extractMidiClip: typeof EMC;
