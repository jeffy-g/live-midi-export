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
 * @file src/lib/ableton/live-cc-curve.mts
 * @date 2026/07/01 22:14:53 - by GPT-5.5
 * @remarks old name: live-cc-curve.hash-compat
 */
/**
 * Specialized cubic bezier for p0=0, p3=1.
 *
 * This intentionally keeps the original Bernstein-form evaluation order, including
 * `u * u * u * 0` and `t * t * t * 1`, so output remains bit-compatible with:
 *
 *   cubicBezier(t, 0, p1, p2, 1)
 *
 * Do not replace this with Horner form when file-hash compatibility matters.
 *
 * @type {(t: number, p1: number, p2: number) => number}
 */
const cubicBezier01Compat = (t, p1, p2) => {
  const u = 1 - t;
  return u * u * u * 0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * 1;
};
/**
 * Original-compatible `targetX -> t` solver.
 *
 * Important compatibility details:
 * - no endpoint clamp; the old code returned a near-endpoint t for 0/1
 * - returns the last tested midpoint, not `(low + high) / 2` after the loop
 * - uses the original Bernstein-form cubic evaluation order
 *
 * @type {(targetX: number, control1X: number, control2X: number) => number}
 * @showEmit
 */
const findTForXCompat = (targetX, control1X, control2X) => {
  let low = 0;
  let high = 1;
  let t = 0.5;
  // @ts-ignore TS2748: using "preserveConstEnums:false" to replace the const enum after transplie,
  for (let i = 0; i++ < 17 /* EBezierBinaryIteration.BEZIER_BINARY_ITERATIONS */; ) {
    t = (low + high) / 2;
    if (cubicBezier01Compat(t, control1X, control2X) < targetX) low = t;
    else high = t;
  }
  return t;
};
/**
 * @import { TBezierControlPoints } from "./live-cc-curve.mjs";
 */
/**
 * 正規化された x 値 (0～1) に対する値の補間を、ベジェ曲線上で計算します。
 *
 * This is output-compatible with the original implementation, but removes the
 * unused generic cubicBezier/findTForX2 pair and replaces the tolerance loop with
 * the equivalent fixed 17-iteration loop.
 *
 * @type {(normalizedX: number, controlPoints: TBezierControlPoints, startValue: number, endValue: number) => number}
 */
export const evalBezierRange = (normalizedX, controlPoints, startValue, endValue) => {
  const t = findTForXCompat(normalizedX, controlPoints.p1x, controlPoints.p2x);
  const normalizedY = cubicBezier01Compat(t, controlPoints.p1y, controlPoints.p2y);
  return startValue + (endValue - startValue) * normalizedY;
};
/**
 * Factory version for repeated sampling directly from an Ableton curve event.
 *
 * This keeps the same numeric evaluation order as `createBezierRangeFactory`,
 * while converting the raw control point strings only once.
 *
 * @param {TBezierCurveParameters} startPoint
 * @param {number} startValue __`floating number`__
 * @param {number} endValue __`floating number`__
 * @returns {(normalizedX: number) => number}
 */
export const createBezierRangeFactory2 = (startPoint, startValue, endValue) => {
  var p1x = +startPoint.CurveControl1X;
  var p1y = +startPoint.CurveControl1Y;
  var p2x = +startPoint.CurveControl2X;
  var p2y = +startPoint.CurveControl2Y;
  var delta = endValue - startValue;
  return (normalizedX) => {
    const t = findTForXCompat(normalizedX, p1x, p2x);
    const normalizedY = cubicBezier01Compat(t, p1y, p2y);
    return startValue + delta * normalizedY;
  };
};