/*!
// Copyright jeffy-g 2017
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
 * @file src/debug/inspect.mts
 * @see https://github.com/microsoft/reflect-metadata
 */
import type { TClassDecorator2, TAspect, TAspectListener, TAspectWithListeners, TAroundWithListeners } from "./inspect-types.mts";
export * from "./inspect-types.mjs";
/**
 * Use this debugMode method when suppressing inspect.
 *
 * @param {TTruthy=} on
 */
declare const debug: (on?: TTruthy) => void;
/**
 * Whether `inspect` is enable/disable
 *
 * + __`true`__ is `enable` otherwise `disable`
 */
declare const isEnable: () => boolean;
/**
 * @param {TAspect} aspect
 * @returns {MethodDecorator}
 */
declare const methodFixer: (aspect: TAspect) => MethodDecorator;
/**
 * @template {Function & { prototype: { constructor: Function }}} GFunction
 * @param {GFunction} target MUST BE `Function` not `Arrow function`
 * @param {TAspect} aspect
 * @returns {GFunction} decorated `target.prototype.constructor` by `aspect`
 * @date 2022/4/2
 */
declare const decorateFunction: <
  GFunction extends Function & {
    prototype: {
      constructor: Function;
    };
  },
>(
  target: GFunction,
  aspect: TAspect,
) => GFunction;
/** @type {<GFunction extends (...a: any[]) => any>(fn: GFunction, ...adv: TAspect[]) => GFunction} */
declare const composeDecorateFunction: <GFunction extends (...a: any[]) => any>(fn: GFunction, ...adv: TAspect[]) => GFunction;
/**
 * **inject aspect things to js class**.
 *
 * @param {TAspect} aspect
 * @param {string[]} [nameList] can be ignored but do not pass the empty array. default: decorate all property.
 * @param {boolean} [isExcludes=false] default false.
 * @returns {TClassDecorator2}
 */
declare const injectAspect: (
  aspect: TAspect,
  /**
   * can be ignored but do not pass the empty array.
   */
  nameList?: string[],
  isExcludes?: boolean,
) => TClassDecorator2;
/** @type {(aspect: TAspect) => MethodDecorator} */
declare const inspect: (aspect: TAspect) => MethodDecorator;
/** @type {(fn: Function) => string} */
export declare const getCtorOrFunctionName: (fn: Function) => string;
/**
 * log output at before enter in method.
 *
 * FIXME: cannot apply `constructor`.
 *
 * NOTE: params are use by script native.
 *
 * @type {TAspectWithListeners<[name: string, thisp: any, args: IArguments]>}
 * @date 2026/06/28 did annotated
 */
export declare const enter: TAspectWithListeners<[name: string, thisp: any, args: IArguments]>;
/**
 * @type {TAspectWithListeners<[name: string, thisp: any, args: IArguments]>}
 */
export declare const enterTimestamp: TAspectWithListeners<[name: string, thisp: any, args: IArguments]>;
/**
 * let's check the passed arguments and return value.
 *
 * NOTE: params are use by script native.
 *
 * @type {TAspectWithListeners<[state: "enter" | "exit", name: string, thisp: any, args: IArguments]>}
 * @date 2026/06/28 did annotated
 */
export declare const checkArgs: TAspectWithListeners<[state: "enter" | "exit", name: string, thisp: any, args: IArguments]>;
export declare const reportAspect: () => void;
/**
 * Dedicated to **`arrow function`**
 * @type {TAroundWithListeners<unknown[], unknown>}
 */
export declare const arrowFnTime: TAroundWithListeners<unknown[], unknown>;
/**
 * time measurement.
 *
 * Dedicated to **`normal function`**
 *
 * NOTE: params are use by script native.
 *
 * @type {TAspectWithListeners<[tspan: number, name: string, thisp: any, args: IArguments]>}
 * @date 2026/06/28 did annotated
 */
export declare const time: TAspectWithListeners<[tspan: number, name: string, thisp: any, args: IArguments]>;
/**
 * @template {unknown[]} GArgs
 * @param {TAspectWithListeners<GArgs>} aspect
 * @param {TAspectListener<GArgs>} listener
 * @returns {void}
 * @date 2026/06/28
 */
export declare const registerAspectListener: <GArgs extends unknown[]>(aspect: TAspectWithListeners<GArgs>, listener: TAspectListener<GArgs>) => void;
/**
 * NOTE: this module are legacy implementation
 *
 * @see {@link https://zenn.dev/sora_kumo/articles/da0a73424ef1c4 TypeScript@5のDecoratorを動かしてみる}
 */
declare const _default: {
  debug: typeof debug;
  isEnable: typeof isEnable;
  /**
   * 2022/4/2 0:57:16
   */
  decorateFunction: typeof decorateFunction;
  composeDecorateFunction: typeof composeDecorateFunction;
  methodFixer: typeof methodFixer;
  /**
   * ### inject aspect things to js class.
   *
   * ```
   * // 2017/7/11 0:17:41
   * import inspects, { enter } from "./debug/inspect.mjs";
   * // NOTE: Since jsdoc does not interpret html entity, double-byte character ＠ is used
   * ＠inspects.injectAspect(enter)
   * class Calc {
   *     add(a: number, b: number): number {
   *         return a + b;
   *     }
   * }
   *
   * new Calc().add(1, 4);
   * //> Calc::add
   * ```
   *
   * @param {TAspect} aspect
   * @param {string[]} [nameList]
   * @returns {ClassDecorator}
   */
  injectAspect: typeof injectAspect;
  /** #### debug
   *
   * @example
   * // 2017/7/11 0:17:41
   * import inspects, { checkArgs } from "../../util/inspect/";
   *
   * class Calc {
   *     // NOTE: Since jsdoc does not interpret html entity, double-byte character ＠ is used
   *     ＠inspects.inspect(checkArgs)
   *     add(a: number, b: number): number {
   *         return a + b;
   *     }
   * }
   *
   * new Calc().add(1, 4);
   * //> Calc::add enter: 1,4
   * //> Calc::add exit : 5
   *
   * @param target the method own class instance.(but, cannot actual instance...???
   * @param name   method name.
   * @param descriptor TypedPropertyDescriptor for method.
   */
  inspect: typeof inspect;
};
export default _default;
