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
 * @file src/types/live/automation/index.mts
 * @summary Automation-related type definitions for Ableton Live XML parsing.
 */
import type { TEnumEvent, TFloatEvent, TBoolValueAttribute, TNumValueAttribute } from "../_internal/commons.mts";
import type { TLockableTargetEnvelope } from "../device/index.mts";
/**
 * Registry of Ableton automation event entries known to the Live data projection.
 *
 * `FloatEvent` is the current production path used by tempo and controller extraction.
 * Additional event families can be registered here when a future consumer needs them,
 * without redesigning the generic {@link TAutomation} container.
 *
 * @internal
 */
type TAutomationEventsMap = {
  FloatEvent: TFloatEvent;
  EnumEvent: TEnumEvent;
};
/**
 * Extensible projection of Ableton Live's `<Automation><Events>` container.
 *
 * The defaults deliberately describe the `FloatEvent` stream consumed by the current
 * tempo extraction path. A future consumer can opt into another registered entry by
 * supplying both its XML entry name and projected value type.
 *
 * @template GEntryKey Event element name stored below `<Events>`.
 * @template GValue Projected value type for the selected event element.
 *
 * @example Future specialization without changing the default tempo contract.
 * ```ts
 * type TEnumAutomation = TAutomation<"EnumEvent", TEnumEvent>;
 * ```
 */
export type TAutomation<GEntryKey extends keyof TAutomationEventsMap = "FloatEvent", GValue = TAutomationEventsMap[GEntryKey]> = {
  Events: {
    [k in GEntryKey]: GValue | GValue[];
  };
};
/**
 * Minimal automation-envelope projection used to locate and consume a target stream.
 *
 * `EnvelopeTarget.PointeeId` links the envelope to an `AutomationTarget.Id`.
 * The current `Automation` field therefore keeps the default `FloatEvent`
 * projection required by tempo extraction, while {@link TAutomation} remains the
 * extension seam for future event consumers.
 */
export type TAutomationEnvelope = {
  EnvelopeTarget: {
    /**
     * + case: `MainTrack` -> `<Tempo>`
     *   + References `//Tempo/AutomationTarget/@Id`
     *
     *   ```
     *   "/Ableton/LiveSet/MainTrack/AutomationEnvelopes/Envelopes/AutomationEnvelope[]/EnvelopeTarget/PointeeId/@Value"
     *   ```
     */
    PointeeId: TNumValueAttribute;
  };
  Automation: TAutomation;
};
export type TAutomationEnvelopes = {
  Envelopes?: {
    AutomationEnvelope: TAutomationEnvelope | TAutomationEnvelope[];
  };
};
export type TAutomationTransformViewState = {
  IsTransformPending: TBoolValueAttribute;
  /**
   * ```xml
   * <TimeAndValueTransforms />
   * ```
   */
  TimeAndValueTransforms?: unknown;
};
export type TTempo = {
  /**
   * **important**: global temp value (initial)
   */
  Manual: TNumValueAttribute;
  /**
   * Tempo automation view range
   */
  MidiControllerRange: {
    /** low value */
    Min: TNumValueAttribute;
    /** height value */
    Max: TNumValueAttribute;
  };
  /**
   * + Refere to `/Ableton/LiveSet/MainTrack/AutomationEnvelopes/Envelopes/AutomationEnvelope[]/EnvelopeTarget/PointeeId/@Value`
   *
   * ```
   * "/Ableton/LiveSet/MainTrack/DeviceChain/Mixer/Tempo/AutomationTarget"
   * ```
   */
  AutomationTarget: TLockableTargetEnvelope;
  ModulationTarget: TLockableTargetEnvelope;
};
export {};
