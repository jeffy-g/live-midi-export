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
/**
 * Legacy note: このモジュールはクラス向けのレガシー実装です。
 * - クラス: 従来どおり `injectAspect` / `inspect()` を利用
 * - 関数: 新実装の `debug/decorate.mts` の `decorateFunction` / `decorate` を推奨
 */
import { performanceNow, isTruthy, getTimestamp, selectFromEnv } from "../lib/core/utils.mjs";
import {
  log,
} from "./inspect-types.mjs";
export * from "./inspect-types.mjs";
/**
 * @import {
 *   TClassDecorator2, TAspect,
 *   TAspectListener,
 *   TAspectWithListeners,
 *   TAroundWithListeners,
 * } from "./inspect-types.mts";
 */
/**
 * @date 2026/06/23 09:43:57 - default is __`disable`__
 * @type {TTruthy=}
 */
let DBG_ = selectFromEnv("ENABLE_LME_INSPECT");
/**
 * Use this debugMode method when suppressing inspect.
 *
 * @param {TTruthy=} on
 */
const debug = (on) => {
  DBG_ = +isTruthy(on);
};
/**
 * Whether `inspect` is enable/disable
 *
 * + __`true`__ is `enable` otherwise `disable`
 */
const isEnable = () => !!DBG_;
/**
 * ### How to apply `Function`
 *
 *  * **CAVEAT**: CANNOT apply allow function
 *
 * ```js
 * // First, run "./js-decorator.js" at chrome etc
 *
 * // next, define some function at chrome console
 * function ok() {
 *   console.log("OK");
 * }
 *
 * // then use decorator feature
 * const decorate = injectAspect(time);
 * const decorated = decorate(ok).prototype.constructor;
 *
 * // finally, execute decorated();
 * decorated();
 * ```
 *
 * @template {Function} GFunction
 * @param {GFunction} target
 * @param {TAspect} aspect
 * @param {string[]=} nameList
 * @param {boolean=} [isExcludes=false]
 */
const prospectMethods = (target, aspect, nameList, isExcludes = false) => {
  let i = 1;
  do {
    const subject = i ? target : target.prototype;
    const descs = Object.getOwnPropertyDescriptors(subject);
    inner: for (const name in descs) {
      if (nameList && isExcludes === nameList.includes(name)) {
        continue inner;
      }
      const desc = descs[name];
      if (desc.writable && typeof desc.value === "function") {
        const descriptor = /** @type {PropertyDescriptor} */ (methodFixer(aspect)(target, name, desc));
        Object.defineProperty(subject, name, descriptor);
      }
    }
  } while (i--);
};
/**
 * @param {TAspect} aspect
 * @returns {MethodDecorator}
 */
const methodFixer = (aspect) => {
  /** @type {<GMethod = Function>(target: object, name: string | symbol, descriptor: TypedPropertyDescriptor<GMethod>) => TypedPropertyDescriptor<GMethod>} */
  return function (target, name, descriptor) {
    if (DBG_) {
      const className = getCtorOrFunctionName(/** @type {Function} */ (target));
      const implement = descriptor.value;
      name = name.toString();
      const methodNameSuffix = /constructor|prototype/.test(name) ? "" : `::${name}`;
      const fullName = `${className}${methodNameSuffix}`;
      descriptor.value = /** @type {any} */ (
        function () {
          return aspect(this, arguments, /** @type {Function} */ (implement), fullName);
        }
      );
    }
    return descriptor;
  };
};
/**
 * @template {Function & { prototype: { constructor: Function }}} GFunction
 * @param {GFunction} target MUST BE `Function` not `Arrow function`
 * @param {TAspect} aspect
 * @returns {GFunction} decorated `target.prototype.constructor` by `aspect`
 * @date 2022/4/2
 */
const decorateFunction = (target, aspect) => {
  if (typeof target === "function") {
    const descs = Object.getOwnPropertyDescriptors(target);
    let subject;
    let name;
    if (descs.prototype) {
      subject = target.prototype;
      name = "constructor";
    } else {
      subject = target.constructor;
      name = "prototype";
    }
    const desc = Object.getOwnPropertyDescriptor(subject, name);
    const descriptor = /** @type {PropertyDescriptor} */ (methodFixer(aspect)(target, name, /** @type {PropertyDescriptor } */ (desc)));
    return descriptor.value;
  }
  return target;
};
/** @type {<GFunction extends (...a: any[]) => any>(fn: GFunction, ...adv: TAspect[]) => GFunction} */
const composeDecorateFunction = (fn, ...adv) => adv.reduce((f, body) => decorateFunction(f, body), fn);
/**
 * **inject aspect things to js class**.
 *
 * @param {TAspect} aspect
 * @param {string[]} [nameList] can be ignored but do not pass the empty array. default: decorate all property.
 * @param {boolean} [isExcludes=false] default false.
 * @returns {TClassDecorator2}
 */
const injectAspect = (
  aspect,
  /**
   * can be ignored but do not pass the empty array.
   */
  nameList,
  isExcludes = false,
) => {
  return function (target) {
    DBG_ && prospectMethods(target, aspect, nameList, isExcludes);
    return target;
  };
};
/** @type {(aspect: TAspect) => MethodDecorator} */
const inspect = (aspect) => {
  return methodFixer(aspect);
};
/** @type {(fn: Function) => string} */
export const getCtorOrFunctionName = (fn) => {
  if (fn.name && fn.name !== "Function") {
    return fn.name;
  }
  const ctor = fn.constructor;
  if (ctor?.name && ctor.name !== "Function") {
    return ctor.name;
  }
  try {
    const match = /(?:function|class)\s+([A-Za-z_$][\w$]*)/.exec(ctor.toString());
    if (match) {
      return match[1];
    }
  } catch {
  }
  return "<anonymous>";
};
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
export const enter = (thisp, args, implement, name) => {
  const listeners = enter.listeners;
  if (listeners) {
    for (const l of listeners) l(name, thisp, args);
  } else log(`[enter]: ${name}`);
  return implement.apply(thisp, args);
};
/**
 * @type {TAspectWithListeners<[name: string, thisp: any, args: IArguments]>}
 */
export const enterTimestamp = (thisp, args, implement, name) => {
  const listeners = enterTimestamp.listeners;
  if (listeners) {
    for (const l of listeners) l(name, thisp, args);
  } else log(`[${getTimestamp()}]: ${name}`);
  return implement.apply(thisp, args);
};
/**
 * let's check the passed arguments and return value.
 *
 * NOTE: params are use by script native.
 *
 * @type {TAspectWithListeners<[state: "enter" | "exit", name: string, thisp: any, args: IArguments]>}
 * @date 2026/06/28 did annotated
 */
export const checkArgs = (thisp, args, implement, name) => {
  log(`${name} enter: `, args);
  let result = implement.apply(thisp, args);
  log(`${name} exit : `, result);
  return result;
};
/** @type {number[]} */
const timeSpans = [];
export const reportAspect = () => {
  const total = timeSpans.reduce((total, tspan) => total + tspan, 0);
  const count = timeSpans.length;
  console.error(`
- - - - - - - - - - - - - - - - -
TIME SPAN ASPECTS (unit: ms)
  Samples: ${count}
  Average: ${(total / count).toFixed(4)}
  Total  : ${total.toFixed(4)}
- - - - - - - - - - - - - - - - -
`);
  timeSpans.length = 0;
};
/**
 * Dedicated to **`arrow function`**
 * @type {TAroundWithListeners<unknown[], unknown>}
 */
export const arrowFnTime = (_thisp, args, next, name) => {
  let st = performanceNow();
  let result = next(...args);
  let tspan = performanceNow() - st;
  timeSpans.push(tspan);
  let consumed = callAspectListeners(arrowFnTime.listeners, tspan, name, _thisp, args);
  !consumed && log(`[time]: ${name}(${tspan.toFixed(4)}ms)`);
  return result;
};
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
export const time = (thisp, args, implement, name) => {
  let st = performanceNow();
  let result = implement.apply(thisp, args);
  let tspan = performanceNow() - st;
  timeSpans.push(tspan);
  let consumed = callAspectListeners(time.listeners, tspan, name, thisp, args);
  !consumed && log(`[time]: ${name}(${tspan.toFixed(4)}ms)`);
  return result;
};
/**
 * @template {unknown[]} GArgs
 * @template {ReturnType<TAspectListener<GArgs>>} GReturn
 * @param {Array<TAspectListener<GArgs>>=} listeners
 * @param {GArgs} params
 * @returns {GReturn}
 * @date 2026/06/28
 */
const callAspectListeners = (listeners, ...params) => {
  let consumed = 0;
  if (listeners?.length) {
    for (const l of listeners) consumed |= l(...params);
  }
  return /** @type {GReturn} */ (consumed);
};
/**
 * @template {unknown[]} GArgs
 * @param {TAspectWithListeners<GArgs>} aspect
 * @param {TAspectListener<GArgs>} listener
 * @returns {void}
 * @date 2026/06/28
 */
export const registerAspectListener = (aspect, listener) => {
  const l = (aspect.listeners ??= []);
  if (!l.includes(listener)) {
    l.push(listener);
  }
};
/**
 * NOTE: this module are legacy implementation
 *
 * @see {@link https://zenn.dev/sora_kumo/articles/da0a73424ef1c4 TypeScript@5のDecoratorを動かしてみる}
 */
export default {
  debug,
  isEnable,
  /**
   * 2022/4/2 0:57:16
   */
  decorateFunction,
  composeDecorateFunction,
  methodFixer,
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
  injectAspect,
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
  inspect,
};