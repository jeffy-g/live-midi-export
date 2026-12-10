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
 * @file src/types/index.mts
 */
declare global {
  type UWrap<T> = T | undefined;
  /**
   * Type for truthy values.
   *
   * This type is used to ensure that options are set to a valid truthy value.
   *
   * ```ts
   * const isEnabled: TTruthy = true; // valid
   * const count: TTruthy = 42; // valid
   * const name: TTruthy = "Live Export"; // valid
   * const obj: TTruthy = {}; // valid
   * const nothing: TTruthy = null; // invalid, will cause a type error
   *
   * // TIP: convert truthy
   * import { isTruthy } from "./lib/core/utils.mjs";
   *
   * // falsy (returns 0)
   * opt.isOk = +isTruthy();
   * const isEnabled = +isTruthy(true);     // 1
   * const count = +isTruthy(42);           // 1
   * const name = +isTruthy("Live Export"); // 1
   * const obj = +isTruthy({});             // 1
   * const nothing = +isTruthy(null);       // 0
   *
   * ```
   */
  type TTruthy = true | number | string | object | symbol | bigint;
}
export type * from "./live/index.mts";
export type * from "./project.mts";
export type * from "./config.mts";
