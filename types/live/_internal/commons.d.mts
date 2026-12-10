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
 * @file src/types/live/_internal/commons.mts
 * @summary Common primitive type definitions for Ableton Live XML parsing.
 */
/**
 * ### Bezier curve parameters for automation envelopes.
 *
 * + This type is used to define the control points of a Bezier curve
 * + that can be applied to automation events in Ableton Live.
 *   It includes parameters for two control points to define the curve's shape.
 */
export type TBezierCurveParameters = {
  /**
   * NOTE: floating string
   */
  CurveControl1X: `${number}`;
  /**
   * NOTE: floating string
   */
  CurveControl1Y: `${number}`;
  /**
   * NOTE: floating string
   */
  CurveControl2X: `${number}`;
  /**
   * NOTE: floating string
   */
  CurveControl2Y: `${number}`;
};
export type TLomIdAttribute = {
  LomId: `${number}`;
};
export type TFloatEventBase = {
  /**
   * NOTE: floating string
   *
   * __There is always a dummy event with Time: -63072000 at index 0 of the Event Array.__ (at 2025/6/16 5:58:57)
   *
   * See markdown - [__About FloatEvent 0 index__](./floot-event-index0.md)
   *
   * @see {@link https://cycling74.com/ja/forums/get_current_smpte_song_time get_current_smpte_song_time - Max For Live Forum}
   */
  Time: `${number}`;
  /**
   * NOTE: floating string
   */
  Value: `${number}`;
};
/**
 * ### Control Change Event, Tempo event type
 *
 * + __`IF THE ELEMENT SIZE IS 2 OR GREATER`__, **`Live` sorts by `Time` property**.
 * + This type is used to represent a control change event or a tempo event in Ableton Live's automation system.
 * + It includes a time value, a value for the event, and optional Bezier
 *    curve parameters to define the shape of the automation curve.
 */
export type TFloatEvent = TFloatEventBase & Partial<TBezierCurveParameters>;
export type TEnumEvent = TFloatEventBase;
/**
 * ### Value Object type
 *
 * + This type is used to represent a value object in Ableton Live's XML structure.
 * + It includes a single property `Value` that holds a string value.
 * + This is commonly used for various properties in the XML structure, such as
 *   names, annotation, and other string values.
 */
export type TValueObject<GValue = string> = {
  /**
   * **empty** string or some string given
   */
  Value: GValue;
};
export type TNumValueAttribute = TValueObject<`${number}`>;
type Enumerate<N extends number, Acc extends number[] = []> = Acc["length"] extends N ? `${Acc[number]}` : Enumerate<N, [...Acc, Acc["length"]]>;
/**
 * + `-1` is not specified
 */
export type TColorValueObject = TValueObject<"-1" | Enumerate<70>>;
export type TBoolValueAttribute = TValueObject<"true" | "false">;
export type TIdAttribute = {
  /**
   * always Id number string
   */
  Id: `${number}`;
};
/**
 * + exists in the `*Track*` element
 * + Example
 *
 * ```xml
 * <!-- default -->
 * <Name>
 *   <EffectiveName Value="1-MIDI" />
 *   <UserName Value="" />
 *   <Annotation Value="" />
 *   <MemorizedFirstClipName Value="" />
 * </Name>
 *
 * <!--
 * `UserName` is updated when the user enters a name.
 * `Annotation` is the content of "Edit info text."
 * -->
 * <Name>
 *   <EffectiveName Value="Chopin-Ballade_No1_in_GMinor-Op23" />
 *   <UserName Value="Chopin-Ballade_No1_in_GMinor-Op23" />
 *   <Annotation Value="Ballade No.1, Op.23 (1831)" />
 *   <MemorizedFirstClipName Value="" />
 * </Name>
 * ```
 */
export type TNameObject = {
  EffectiveName: TValueObject;
  /**
   * The default is an empty string.
   *
   * When the name is changed by the user, it is recorded here, and
   * it seems to be basically the same value as `EffectiveName`.
   */
  UserName: TValueObject;
  /**
   * Edited `annotation` are recorded here.
   */
  Annotation: TValueObject;
  MemorizedFirstClipName: TValueObject;
};
export {};
