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
 * @file src/types/live/device/index.mts
 * @summary Device-related type definitions for Ableton Live XML parsing.
 */
import type { TValueObject, TIdAttribute, TBoolValueAttribute, TNumValueAttribute } from "../_internal/commons.mts";
import type { TRouting, TDeviceChainInTrackDeviceChain } from "../routing/index.mts";
import type { TClipAutomation, TMidiClip } from "../midi/index.mts";
export type TLockableTargetEnvelope = TIdAttribute & {
  LockEnvelope: TNumValueAttribute;
};
/**
 * + `<MidiCCOnOffThresholds/>`
 */
export type TMidiCCOnOffThresholds = {
  /** e.g. `64` */
  Min: TNumValueAttribute;
  /** e.g. `127` */
  Max: TNumValueAttribute;
};
/**
 * `<MidiControllerRange/>`
 *
 * + default:
 *   + Min - `-1`
 *   + Max - `1`
 */
export type TMidiControllerRange = TMidiCCOnOffThresholds;
export type TLiveAtomicDeviceMap = {
  MidiCCOnOffThresholds: TMidiCCOnOffThresholds;
  MidiControllerRange: TMidiCCOnOffThresholds;
  ModulationTarget: TLockableTargetEnvelope;
};
export type TLiveAtomicDevice<GExtras extends keyof TLiveAtomicDeviceMap = never, GManualType = TNumValueAttribute> = {
  LomId: TNumValueAttribute;
  Manual: GManualType;
  AutomationTarget: TLockableTargetEnvelope;
} & {
  [K in GExtras]: TLiveAtomicDeviceMap[K];
};
export type TControllerTargetsEntry = TLockableTargetEnvelope;
export type TMidiControllerIndex = `ControllerTargets.${number}`;
/**
 * + `Id` attribute are `PointeeId`
 * ```
 * `ControllerTargets.${0..130}`
 * ```
 */
export type TMidiControllers = {
  [name: TMidiControllerIndex]: TControllerTargetsEntry;
};
/**
 * ```
 * "<MidiTrack>/DeviceChain/MainSequencer/ClipSlotList/ClipSlot[]"
 * ```
 */
export type TClipSlot = TIdAttribute & {
  LomId: TNumValueAttribute;
  ClipSlot: {
    Value: {
      MidiClip?: TMidiClip;
    };
  };
  HasStop: TBoolValueAttribute;
};
export type TMainSequencer = {
  /**
   * __`Ableton/LiveSet/Tracks/MidiTrack/DeviceChain/MainSequencer/ClipTimeable`__
   */
  ClipTimeable: {
    ArrangerAutomation: TClipAutomation;
  };
  /**
   * another `MidiClip` root (maybe variant?)
   *
   * ```
   * "/Ableton/LiveSet/Tracks/MidiTrack[1]/DeviceChain/MainSequencer/ClipSlotList"
   * ```
   */
  ClipSlotList: {
    ClipSlot?: TClipSlot | TClipSlot[];
  };
  /**
   * __`Ableton/LiveSet/Tracks/MidiTrack/DeviceChain/MainSequencer/MidiControllers`__
   *
   * + <ControllerTargets.0> - __`PitchBend`__
   * + <ControllerTargets.1> - __`ChannelPressure`__
   * + <ControllerTargets.2> - __`CC 0 (Bank Select)`__
   * + <ControllerTargets.#N> - __`CC #N`__
   */
  MidiControllers: TMidiControllers;
};
/**
 * NOTE: DeviceChain は MainSequencer の子要素であり、MIDI トラックのデバイスチェーンを表す
 *
 *  + e.g - __`Ableton/LiveSet/Tracks/MidiTrack/DeviceChain`__
 */
export type TTrackDeviceChain = {
  AudioInputRouting: TRouting;
  MidiInputRouting: TRouting;
  AudioOutputRouting: TRouting;
  MidiOutputRouting: TRouting;
  Mixer: {
    CrossFadeState: TLiveAtomicDevice;
    On: TLiveAtomicDevice<"MidiCCOnOffThresholds", TBoolValueAttribute>;
    Speaker: TLiveAtomicDevice<"MidiCCOnOffThresholds", TBoolValueAttribute>;
    Pan: TLiveAtomicDevice<"MidiControllerRange" | "ModulationTarget">;
    SplitStereoPanR: TLiveAtomicDevice<"MidiControllerRange" | "ModulationTarget">;
    SplitStereoPanL: TLiveAtomicDevice<"MidiControllerRange" | "ModulationTarget">;
    Volume: TLiveAtomicDevice<"MidiControllerRange" | "ModulationTarget">;
  };
  /**
   * + e.g - __`Ableton/LiveSet/Tracks/MidiTrack/DeviceChain/MainSequencer`__
   */
  MainSequencer: TMainSequencer;
  DeviceChain?: TDeviceChainInTrackDeviceChain;
};
/**
 * ### Type of `.adg`
 * @todo 2026/08/17 11:03:00
 */
export type TGroupDevicePreset = {
  OverwriteProtectionNumber: TNumValueAttribute;
  Device: {
    AudioEffectGroupDevice: TIdAttribute;
    UserName: TValueObject;
    Annotation: TValueObject;
  };
  PresetRef: {};
  BranchPresets: {};
};
