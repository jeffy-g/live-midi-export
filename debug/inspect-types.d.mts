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
 * Around advice used to wrap a standalone function.
 *
 * @param thisp `this` value received by the wrapped function.
 * @param args Arguments passed to the wrapped function.
 * @param next Delegate that invokes the wrapped function.
 * @param name Display name of the wrapped function.
 * @returns The wrapped function result, or a promise resolved with that result.
 */
export type TAround<GArgs extends unknown[], GReturn> = (thisp: unknown, args: GArgs, next: (...a: GArgs) => GReturn, name: string) => GReturn | Promise<GReturn>;
/** Class decorator that returns the original or replacement constructor. */
export type TClassDecorator2 = <GFunction extends Function>(target: GFunction) => GFunction;
/**
 * Legacy method aspect used by `injectAspect` and `inspect`.
 *
 * The aspect controls when and how the original method delegate is invoked.
 *
 * @param thisp `this` value received by the decorated method.
 * @param args Arguments passed to the decorated method.
 * @param delegate Original method implementation.
 * @param name Display name of the decorated method.
 * @returns The value produced by the aspect.
 */
export type TAspect = <GDelegate extends Function>(thisp: unknown, args: IArguments, delegate: GDelegate, name: string) => unknown;
/**
 * Listener notified by an instrumented aspect.
 *
 * @returns `1` when the listener handled the aspect output; otherwise `0`.
 */
export type TAspectListener<GArgs extends unknown[]> = (...parameters: GArgs) => 0 | 1;
/** Legacy method aspect with optional instrumentation listeners. */
export type TAspectWithListeners<GArgs extends unknown[]> = TAspect & {
  listeners?: Array<TAspectListener<GArgs>>;
};
/** Around advice with optional instrumentation listeners. */
export type TAroundWithListeners<GArgs extends unknown[], GReturn extends unknown> = TAround<GArgs, GReturn> & {
  listeners?: Array<TAspectListener<GArgs>>;
};
/**
 * @tips {@link https://developer.mamezou-tech.com/blogs/2023/02/15/typescript5-decorator-intro/ TypeScript5で導入されたStage 3のDecoratorを眺めてみる(2023/02)}
 */
/**
 * @todo `exportLog` の出力を邪魔するので、inspector の log は別途 file に書き出すか,
 * &nbsp;&nbsp;string[] として保持して、後に参照できるようにする
 */
export declare const log: (...args: any[]) => void;
export declare const hasOwn: (v: PropertyKey) => boolean;
export declare const fnToString: () => string;
/**
 * Arrow-like (not a constructor and not a `class`)
 * - Strictly identifying an "arrow function" is difficult according to the specification.
 * - In practice, a relaxed check is used based on the criteria that it is "not a constructor (lacks a `prototype`)" and "not a `class` string."
 * @type {(fn: unknown) => fn is (...a: any[]) => any}
 */
export declare const isArrowFunction: (fn: unknown) => fn is (...a: any[]) => any;
/**
 * ...or a "regular function" (one that can be used with `new`)?
 * @type {(fn: unknown) => fn is (...a: any[]) => any}
 */
export declare const isConstructorLike: (fn: unknown) => fn is new (...a: any[]) => any;
/**
 * Is it a class declaration? (Does `toString` start with `'class '`?)
 * @type {(fn: unknown) => fn is (...a: any[]) => any}
 */
export declare const isClass: (fn: unknown) => boolean;
