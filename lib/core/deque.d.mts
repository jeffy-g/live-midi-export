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
 * @file src/lib/core/deque.mts
 * @summary This deque implementation is taken from my npm package "mini-semaphore"
 */
/**
 * ### Implementation restricted to FIFO
 *
 * This class uses a ring buffer for efficient FIFO operations.
 * The maximum buffer size is **`1073741824`**.
 *
 * This class is based on https://github.com/petkaantonov/deque/blob/master/js/deque.js
 * Released under the MIT License: https://github.com/petkaantonov/deque/blob/master/LICENSE
 *
 * @template {any} T
 */
export declare class Deque<T extends any> {
  _c: number;
  _l: number;
  _f: number;
  /** @type {T[]} */
  _a: T[];
  length: number;
  /**
   * default capacity `16`
   * @param {number=} ic initial capacity
   */
  constructor(ic?: number);
  /**
   * @param {T} s subject
   */
  push(s: T): void;
  pop(): T | undefined;
  /**
   * @param {number} index
   */
  at(index: number): T | undefined;
  shift(): T | undefined;
}
