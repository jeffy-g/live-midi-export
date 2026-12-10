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
import inspects, {
  log,
  time,
  registerAspectListener,
} from "../../debug/inspect.mjs";
import {
  isTruthy,
  selectFromEnv,
} from "../core/utils.mjs";
import { extractMidiClip as EMC } from "./extract-midi-clip.mjs";
/** @type {number} */
let clipIndex;
const timeListener = (tspan, name, _thisp, args) => {
  let subject;
  if (name.includes("extractMidiClip")) {
    subject = (args[0].Name.Value || "-NONAME-") + "$" + clipIndex++;
  } else if (name.includes("LiveSetBuilder")) {
    subject = args[1];
  }
  if (subject) {
    log(`[time]: ${name}("${subject}", ${tspan.toFixed(4)}ms)`);
    return 1;
  }
  return 0;
};
/**
 * Instrumented version of `extractMidiClip`.
 *
 *  + The entity is wrapped in `inspect.decorateFunction(extractMidiClip, time)` to
 *   add side effects such as logging/instrumentation. The type signature is an exact match with the original.
 *
 * @see {@link EMC extractMidiClip}
 * @remarks If you want to disable side effects in production, please import the original module directly.
 */
export const extractMidiClip = selectFromEnv("ENABLE_LME_INSPECT", (envValue) => {
  if (isTruthy(envValue)) {
    clipIndex = 1;
    registerAspectListener(time, timeListener);
    return inspects.composeDecorateFunction(EMC, time);
  }
  return EMC;
});