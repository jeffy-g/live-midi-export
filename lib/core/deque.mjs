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
 * arrayMove
 *
 * @param {unknown[]} src
 * @param {number} si source index
 * @param {unknown[]} dst
 * @param {number} di dest index
 * @param {number} len move count
 */
/* istanbul ignore next */
const am = (src, si, dst, di, len) => {
  for (let j = 0; j < len; ++j) {
    dst[j + di] = src[j + si];
    src[j + si] = void 0;
  }
};
/**
 * pow2AtLeast
 * @param {number} n
 */
const p2l = (n) => {
  n = n >>> 0;
  n--;
  n |= n >> 1;
  n |= n >> 2;
  n |= n >> 4;
  n |= n >> 8;
  n |= n >> 16;
  return n + 1;
};
/**
 * getCapacity
 * @param {number} n
 */
const gc = (n) => {
  return p2l(Math.min(Math.max(16, n | 0), 1073741824));
};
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
export class Deque {
  _c;
  _l;
  _f;
  /** @type {T[]} */
  _a;
  length;
  /**
   * default capacity `16`
   * @param {number=} ic initial capacity
   */
  constructor(ic) {
    /**
     * capacity
     * @internal
     */
    this._c = gc(ic || 16);
    /**
     * current length (size
     * @internal
     */
    this._l = 0;
    /**
     * current front position
     * @internal
     */
    this._f = 0;
    /**
     * @type {T[]}
     * @internal
     */
    this._a = [];
    /**
     * current length (size
     */
    this.length = 0;
  }
  /**
   * @param {T} s subject
   */
  push(s) {
    const l = this._l;
    if (this._c < l + 1) {
      rt(this, gc(this._c * 1.5 + 16));
    }
    const i = (this._f + l) & (this._c - 1);
    this._a[i] = s;
    this.length = this._l = l + 1;
  }
  pop() {
    const l = this._l;
    if (l === 0) {
      return void 0;
    }
    const i = (this._f + l - 1) & (this._c - 1);
    const ret = this._a[i];
    this._a[i] = /** @type {T} */ (void 0);
    this.length = this._l = l - 1;
    return ret;
  }
  /**
   * @param {number} index
   */
  at(index) {
    if (index < 0 || index >= this._l) return undefined;
    const i = (this._f + index) & (this._c - 1);
    return this._a[i];
  }
  shift() {
    const l = this._l;
    /* istanbul ignore if */
    if (l === 0) {
      return void 0;
    }
    const f = this._f;
    const r = this._a[f];
    this._a[f] = /** @type {T} */ (void 0);
    this._f = (f + 1) & (this._c - 1);
    this.length = this._l = l - 1;
    return r;
  }
}
/**
 * resize to
 *
 * @template {any} T
 * @param {Deque<T>} dis
 * @param {number} n expected capacity
 * @todo test code
 */
const rt = (dis, n) => {
  const oc = dis._c;
  dis._c = n;
  const lastIndex = dis._f + dis._l;
  /* istanbul ignore next */
  if (lastIndex > oc) {
    const mc = lastIndex & (oc - 1);
    am(dis._a, 0, dis._a, oc, mc);
  }
};