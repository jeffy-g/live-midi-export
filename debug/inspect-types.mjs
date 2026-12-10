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
 * @file src/debug/inspect-types.mts
 */
/**
 * @tips {@link https://developer.mamezou-tech.com/blogs/2023/02/15/typescript5-decorator-intro/ TypeScript5で導入されたStage 3のDecoratorを眺めてみる(2023/02)}
 */
/**
 * @todo `exportLog` の出力を邪魔するので、inspector の log は別途 file に書き出すか,
 * &nbsp;&nbsp;string[] として保持して、後に参照できるようにする
 */
export const log = console.log.bind(console, "[inspector]");
export const hasOwn = Object.prototype.hasOwnProperty;
export const fnToString = Function.prototype.toString;
/**
 * Arrow-like (not a constructor and not a `class`)
 * - Strictly identifying an "arrow function" is difficult according to the specification.
 * - In practice, a relaxed check is used based on the criteria that it is "not a constructor (lacks a `prototype`)" and "not a `class` string."
 * @type {(fn: unknown) => fn is (...a: any[]) => any}
 */
export const isArrowFunction = (fn) => {
  if (typeof fn !== "function") return false;
  if (hasOwn.call(fn, "prototype")) return false;
  return !/^\s*class\b/.test(fnToString.call(fn));
};
/**
 * ...or a "regular function" (one that can be used with `new`)?
 * @type {(fn: unknown) => fn is (...a: any[]) => any}
 */
export const isConstructorLike = (fn) => {
  if (typeof fn !== "function") return false;
  if (!hasOwn.call(fn, "prototype")) return false;
  return !/^\s*class\b/.test(fnToString.call(fn));
};
/**
 * Is it a class declaration? (Does `toString` start with `'class '`?)
 * @type {(fn: unknown) => fn is (...a: any[]) => any}
 */
export const isClass = (fn) => {
  return typeof fn === "function" && /^\s*class\b/.test(fnToString.call(fn));
};