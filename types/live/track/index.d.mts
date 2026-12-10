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
 * @file src/types/live/track/index.mts
 * @summary Track-related type definitions for Ableton Live XML parsing.
 */
import type { TTrackDeviceChain } from "../device/index.mts";
import type { TAutomationEnvelopes, TTempo } from "../automation/index.mts";
import type { TNameObject, TValueObject, TLomIdAttribute, TBoolValueAttribute, TColorValueObject, TNumValueAttribute } from "../_internal/commons.mts";
import type { TMidiClip } from "../midi/index.mts";
export type TMasterTrackMixer = {
  /**
   * ```
   * // live 12.x
   * "/Ableton/LiveSet/MainTrack/DeviceChain/Mixer/Tempo"
   * // live 11.x
   * "/Ableton/LiveSet/MasterTrack/DeviceChain/Mixer/Tempo"
   * ```
   */
  Tempo: TTempo;
};
export type TMasterTrack = {
  DeviceChain: {
    Mixer: TMasterTrackMixer;
  };
  /**
   * ```
   * //AutomationEnvelopes/Envelopes
   * ```
   */
  AutomationEnvelopes: Required<TAutomationEnvelopes>;
};
export type TTrackDelay = {
  Value: TNumValueAttribute;
  IsValueSampleBased: TBoolValueAttribute;
};
export type TTakeLanes = {
  TakeLanes?: TTakeLane | TTakeLane[];
};
export type TTakeLane = {
  Id: `${number}`;
  Height?: TValueObject;
  IsContentSelectedInDocument?: TValueObject;
  ClipAutomation?: {
    Events: {
      MidiClip?: TMidiClip | TMidiClip[];
    };
    AutomationTransformViewState?: {
      IsTransformPending: TValueObject;
      TimeAndValueTransforms?: unknown;
    };
  };
  Name?: TValueObject;
  Annotation?: TValueObject;
  Audition?: TValueObject;
};
export type TTrackBase = {
  /**
   * これは als xml の element には存在しない
   * @internal
   */
  length?: number;
  Id: `${number}`;
  /**
   * track の annotation は TNameObject の Annotation に格納される
   */
  Name: TNameObject;
  /**
   * + e.g - __`Ableton/LiveSet/Tracks/MidiTrack/DeviceChain`__
   */
  DeviceChain: TTrackDeviceChain;
  LomId: TNumValueAttribute;
  LomIdView: TNumValueAttribute;
  IsContentSelectedInDocument: TBoolValueAttribute;
  PreferredContentViewMode: TNumValueAttribute;
  Color: TColorValueObject;
  /**
   * ```
   * // maybe always empty...? (//AutomationEnvelopes/Envelopes)
   * ```
   */
  AutomationEnvelopes: TAutomationEnvelopes;
  TrackDelay: TTrackDelay;
  /**
   * `TrackGroupId` indicates the Live track group
   *
   *  + Value: `-1` means this track is not in a group
   *
   * e.g
   * ```xml
   * <!-- GroupTrack[@Id=132] の TrackGroup -->
   * <TrackGroupId Value="132" />
   * ```
   */
  TrackGroupId: TNumValueAttribute;
  TrackUnfolded: TBoolValueAttribute;
  DevicesListWrapper: TLomIdAttribute;
  ClipSlotsListWrapper: TLomIdAttribute;
  /**
   * + maybe json string
   *
   * ```
   * // default
   * "{}"
   * ```
   */
  ViewData: TValueObject;
  TakeLanes: TTakeLanes;
  /** `-1` or ... */
  LinkedTrackGroupId: TNumValueAttribute;
};
export type TTrackBaseWith = TTrackBase & {
  SavedPlayingSlot: TNumValueAttribute;
  SavedPlayingOffset: TNumValueAttribute;
  Freeze: TBoolValueAttribute;
  PostProcessFreezeClips: TNumValueAttribute;
  VelocityDetail?: TNumValueAttribute;
  NeedArrangerRefreeze?: TBoolValueAttribute;
};
/**
 * + e.g - __`Ableton/LiveSet/Tracks/MidiTrack`__
 */
export type TMidiTrack = TTrackBaseWith & TControllerTargetMarshaller & {};
export type TControllerTargetMarshaller = {
  /**
   * @param {`${number}`} pointeeId
   * @date 2026/09/14 05:31:26
   * @lmeUniqe
   */
  LookupControllerTarget(pointeeId: `${number}`): number | undefined;
};
/**
 * + e.g - __`Ableton/LiveSet/Tracks/AudioTrack`__
 */
export type TAudioTrack = TTrackBaseWith & {};
/**
 * + e.g - __`Ableton/LiveSet/Tracks/GroupTrack`__
 */
export type TGroupTrack = TTrackBaseWith & {
  Slots: {
    GroupTrackSlot?: Array<{
      Id: string;
      LomId: TValueObject;
    }>;
  };
};
/**
 * + e.g - __`Ableton/LiveSet/Tracks/ReturnTrack`__
 */
export type TReturnTrack = TTrackBase & {};
export type TTracks = {
  MidiTrack?: TMidiTrack | TMidiTrack[];
  AudioTrack?: TAudioTrack | TAudioTrack[];
  GroupTrack?: TGroupTrack | TGroupTrack[];
  ReturnTrack?: TReturnTrack | TReturnTrack[];
};
