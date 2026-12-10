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
import type { TBezierCurveParameters } from "./types.mjs";
/** Ableton Live automation curve control points. p0=(0,0), p3=(1,1) are fixed. */
export type TBezierControlPoints = {
  p1x: number;
  p1y: number;
  p2x: number;
  p2y: number;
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
export declare const evalBezierRange: (normalizedX: number, controlPoints: TBezierControlPoints, startValue: number, endValue: number) => number;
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
export declare const createBezierRangeFactory2: (startPoint: TBezierCurveParameters, startValue: number, endValue: number) => (normalizedX: number) => number;
