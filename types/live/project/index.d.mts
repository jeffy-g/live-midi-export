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
 * @file src/types/live/project/index.mts
 * @summary Project-level type definitions for Ableton Live XML parsing.
 */
import type { TTracks, TMasterTrack } from "../track/index.mts";
import type { TIdAttribute, TValueObject, TLomIdAttribute, TBoolValueAttribute, TColorValueObject, TNumValueAttribute } from "../_internal/commons.mts";
import type { TMidiClip } from "../midi/index.mts";
/**
 * 2025/6/30 17:20:11
 */
export type TLocator = {
  Id: string;
  LomId: TValueObject;
  /** number string */
  Time: TValueObject;
  Name: TValueObject;
  Annotation: TValueObject;
  Mapping: {
    PersistentKeyString: TValueObject;
    /** `true | false` */
    IsNote: TValueObject;
    /** number string */
    Channel: TValueObject;
    /** number string */
    NoteOrController: TValueObject;
    /** number string */
    LowerRangeNote: TValueObject;
    /** number string */
    UpperRangeNote: TValueObject;
    /** number string */
    ControllerMapMode: TValueObject;
  };
  /** `true | false` */
  IsSongStart: TValueObject;
};
/**
 * MIDI key mapping for Transport control
 */
export type TTransportKeyMidi = {
  PersistentKeyString: TValueObject;
  /** `true | false` */
  IsNote: TBoolValueAttribute;
  /** number string */
  Channel: TNumValueAttribute;
  /** number string */
  NoteOrController: TNumValueAttribute;
  /** number string */
  LowerRangeNote: TNumValueAttribute;
  /** number string */
  UpperRangeNote: TNumValueAttribute;
  /** number string */
  ControllerMapMode: TNumValueAttribute;
};
/**
 * Transport section settings
 */
export type TTransport = {
  /** number string */
  PhaseNudgeTempo: TNumValueAttribute;
  /** `true | false` */
  LoopOn: TBoolValueAttribute;
  /**
   * Loop/Punch Record region start
   */
  LoopStart: TNumValueAttribute;
  /**
   * Loop/Punch Record region end
   */
  LoopLength: TNumValueAttribute;
  /** `true | false` */
  LoopIsSongStart: TBoolValueAttribute;
  /** floating string */
  CurrentTime: TNumValueAttribute;
  /** `true | false` */
  PunchIn: TBoolValueAttribute;
  /** `true | false` */
  PunchOut: TBoolValueAttribute;
  /** number string */
  MetronomeTickDuration: TNumValueAttribute;
  /** `true | false` */
  DrawMode: TBoolValueAttribute;
  LoopOnKeyMidi?: TLoopOnKeyMidi;
  StartKeyMidi?: TTransportKeyMidi;
  StopKeyMidi?: TTransportKeyMidi;
};
/**
 * LoopOnKeyMidi type
 */
export type TLoopOnKeyMidi = {
  PersistentKeyString: TValueObject;
  IsNote: TBoolValueAttribute;
  Channel: TNumValueAttribute;
  NoteOrController: TNumValueAttribute;
  LowerRangeNote: TNumValueAttribute;
  UpperRangeNote: TNumValueAttribute;
  ControllerMapMode: TNumValueAttribute;
};
export type TGrid = {
  FixedNumerator: TNumValueAttribute;
  FixedDenominator: TNumValueAttribute;
  GridIntervalPixel: TNumValueAttribute;
  Ntoles: TValueObject;
  SnapToGrid: TValueObject;
  Fixed: TValueObject;
};
export type TScene = TIdAttribute & {
  FollowAction: {
    FollowTime: TNumValueAttribute;
    IsLinked: TBoolValueAttribute;
    LoopIterations: TNumValueAttribute;
    FollowActionA: TNumValueAttribute;
    FollowActionB: TNumValueAttribute;
    FollowChanceA: TNumValueAttribute;
    FollowChanceB: TNumValueAttribute;
    JumpIndexA: TNumValueAttribute;
    JumpIndexB: TNumValueAttribute;
    FollowActionEnabled: TBoolValueAttribute;
  };
  Name: TValueObject;
  Annotation: TValueObject;
  Color: TColorValueObject;
  Tempo: TNumValueAttribute;
  /** true/false */
  IsTempoEnabled: TBoolValueAttribute;
  /** number string */
  TimeSignatureId: TNumValueAttribute;
  /** true/false */
  IsTimeSignatureEnabled: TBoolValueAttribute;
  /** number string */
  LomId: TNumValueAttribute;
  ClipSlotsListWrapper: TLomIdAttribute;
};
export type TGroove = TIdAttribute & {
  LomId: TValueObject;
  Name: TValueObject;
  Clip: TClip;
  Annotation: TValueObject;
};
export type TClip = {
  Value: TMidiClip;
};
export type TMinorVersion = 11 | 12;
export type TTopTrackMap = {
  11: {
    /**
     * CAVEAT: `MasterTrack` has been renamed **`MainTrack`** since Live 12.
     */
    MasterTrack: TMasterTrack;
    MainTrack?: never;
  };
  12: {
    /**
     * ```xml
     * <!-- Live 11.x -->
     * <MasterTrack>
     * <!-- Live 12.x -->
     * <MainTrack SelectedToolPanel="7" SelectedTransformationName="" SelectedGeneratorName="">
     * ```
     * @date 2026/06/22 07:51:20 - support live 12 format
     */
    MainTrack: TMasterTrack & {
      SelectedToolPanel: `${number}`;
      SelectedTransformationName: string;
      SelectedGeneratorName: string;
    };
    MasterTrack?: never;
  };
};
export type TLiveSet<Mv extends TMinorVersion> = TTopTrackMap[Mv] & {
  NextPointeeId: TNumValueAttribute;
  OverwriteProtectionNumber: TNumValueAttribute;
  LomId: TNumValueAttribute;
  LomIdView: TNumValueAttribute;
  Tracks: TTracks;
  Scenes: {
    /**
     * There is at least 1 (complete deletion is not possible).
     *
     * + __Unlimited in standard edition and above__.
     */
    Scene: TScene | TScene[];
  };
  Transport: TTransport;
  /**
   * MIDI data で Meta Event (Marker) として添付可能
   */
  Locators: {
    Locators: {
      Locator?: TLocator | TLocator[];
    };
  };
  /**
   * + e.g. `4`
   */
  GlobalQuantisation: TNumValueAttribute;
  /**
   * + e.g. `4`
   */
  AutoQuantisation: TNumValueAttribute;
  Grid: TGrid;
  /**
   * + min width - maybe `93`
   * + max width - maybe `186`
   */
  TrackHeaderWidth: TNumValueAttribute;
  GroovePool: TLomIdAttribute & {
    Grooves: {
      Groove?: TGroove | TGroove[];
      /**
       * ```xml
       * <!-- no Groove data -->
       * <DefaultGrooveId Value="-1" />
       * <!-- or had Groove element refere to `//Groove/@Id` -->
       * <DefaultGrooveId Value="4" />
       * ```
       */
      DefaultGrooveId: TNumValueAttribute;
    };
  };
};
export type TAbleton<Mv extends TMinorVersion> = {
  LiveSet: TLiveSet<Mv>;
  /**
   * ```
   * MajorVersion="5"
   * ```
   */
  MajorVersion: `${number}`;
  /**
   * ```
   * MinorVersion="11.0_11300"
   * ```
   */
  MinorVersion: `${Mv}.${number}_${number}`;
  /**
   * ```
   * SchemaChangeCount="7"
   * ```
   */
  SchemaChangeCount: `${number}`;
  /**
   * ```
   * Creator=`Ableton Live ${TAbleton<Mv>["MinorVersion"]}`
   * ```
   */
  Creator: string;
  /**
   * ```
   * // e.g
   * Revision="0ef7bb48c0a166460ea30e4c844f15d268eb410b"
   * ```
   */
  Revision: string;
};
/**
 * ### Root type
 * @see live release notes {@link https://www.ableton.com/ja/release-notes/live-12/#live-1246 latest}
 */
export type TAbletonAls = {
  Ableton: TAbleton<11> | TAbleton<12>;
};
