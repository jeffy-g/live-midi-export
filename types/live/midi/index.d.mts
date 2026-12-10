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
 * @file src/types/live/midi/index.mts
 * @summary MIDI-related type definitions for Ableton Live XML parsing.
 */
import type { TValueObject, TBoolValueAttribute, TColorValueObject, TNumValueAttribute } from "../_internal/commons.mts";
import type { TAutomation, TAutomationTransformViewState } from "../automation/index.mts";
/**
 * ### Ableton Live's MIDI Note Event type
 *
 * + This type represents a MIDI note event in Ableton Live's XML structure.
 *   + Only the necessary properties `Time`, `Duration`, `Velocity`, and `IsEnabled` (optional) are required.
 *   * It includes properties for the time, duration, velocity, and whether the note is enabled.
 *   * The time and duration are represented as floating-point strings, while velocity is a string.
 *   * The `IsEnabled` property indicates whether the note is enabled or disabled.
 */
export type TMidiNoteEvent = {
  /** NOTE: floating string */
  Time: `${number}`;
  /** NOTE: floating string */
  Duration: `${number}`;
  /**
   * + floating string
   *
   * ```xml
   * <MidiNoteEvent Time="846.85580253080252" Duration="0.100520833333333337" Velocity="53.59375" OffVelocity="0" NoteId="4620" />
   * ```
   */
  Velocity: `${number}`;
  /**
   * **`CAVEAT:`** This attribute appears to be omitted in Live 12 if it is set to __`"true"`__.
   */
  IsEnabled?: "true" | "false";
};
/**
 * ### Ableton Live's KeyTrack Object type
 *
 * ```
 * `/Ableton/LiveSet/Tracks/MidiTrack[]/DeviceChain/MainSequencer/ClipTimeable/ArrangerAutomation/Events/MidiClip/Notes/KeyTracks/KeyTrack[]`
 * // > MidiKey
 * // > Notes/MidiNoteEvent[]
 * ```
 *
 * + This type represents a key track in Ableton Live's XML structure.
 *   * It includes a MIDI key value and an array of MIDI note events.
 *   * The `MidiKey` property is a value object representing the MIDI key.
 *   * The `Notes` property contains an array of MIDI note events, which can be
 *     either a single `TMidiNoteEvent` or an array of `TMidiNoteEvent` objects.
 *   * This structure is used to represent the MIDI notes associated with a specific key in a MIDI clip.
 */
export type TKeyTrack = {
  MidiKey: TNumValueAttribute;
  Notes: {
    /**
     * + __`IF THE ELEMENT SIZE IS 2 OR GREATER`__, **`Live` sorts by `Time` property**.
     * ```xml
     * <MidiNoteEvent Time="846.85580253080252" Duration="0.100520833333333337" Velocity="53.59375" OffVelocity="0" NoteId="4620" />
     * ```
     *
     * + `TMidiNoteEvent` は必要な property `Time`, `Duration`, `Velocity`, `IsEnabled` (optional) のみです
     *
     * @see {@link TMidiNoteEvent}
     */
    MidiNoteEvent?: TMidiNoteEvent | TMidiNoteEvent[];
  };
};
/**
 * ```
 * /Ableton/LiveSet/Tracks/MidiTrack[1]/DeviceChain/MainSequencer/ClipTimeable/ArrangerAutomation/Events/MidiClip
 * ```
 */
export type TClipEnvelope = {
  /**
   * refer to `//MidiControllers[ancestor::MainSequencer]`
   */
  EnvelopeTarget: {
    PointeeId: TNumValueAttribute;
  };
  Automation: TAutomation;
};
/**
 * ### Ableton Live's MidiClip Loop type
 *
 * + Path: `/Ableton/LiveSet/Tracks/MidiTrack[]/DeviceChain/MainSequencer/ClipTimeable/ArrangerAutomation/Events/MidiClip@Loop`
 *
 * + `LoopStart` stores the Clip Start marker, anchors `StartRelative`, and is
 *   one candidate for the active Loop Start.
 * + `LoopEnd` stores the Clip End marker and is one candidate for the active
 *   Loop End when `LoopOn=true`.
 * + `StartRelative` is added to `LoopStart` to select the source start position.
 * + `HiddenLoopStart` stores another Loop Start candidate. The effective start
 *   is `min(LoopStart, HiddenLoopStart)`.
 * + `HiddenLoopEnd` stores a Loop Length. Its derived source end is
 *   `LoopStart + HiddenLoopEnd`, and the effective end is the greater of that
 *   position and `LoopEnd`.
 * + `OutMarker` identifies an observed clip-detail source/content boundary but
 *   is not used to limit Arrangement playback.
 *
 * ```xml
 * <Loop>
 *   <LoopStart Value="0" />
 *   <LoopEnd Value="927" />
 *   <StartRelative Value="0" />
 *   <LoopOn Value="false" />
 *   <OutMarker Value="504" />
 *   <HiddenLoopStart Value="2.0358422827172826" />
 *   <HiddenLoopEnd Value="938.9370439456377" />
 * </Loop>
 * ```
 * + Schumann_Carnaval_Op9-12[Chopin].als
 *
 * ```xml
 * <!-- Midi clip `Schumann_Carnaval_Op9-12[Chopin]` の xml -->
 * <Loop>
 *   <LoopStart Value="5" />
 *   <LoopEnd Value="167" />
 *   <StartRelative Value="0" />
 *   <LoopOn Value="false" />
 *   <OutMarker Value="167" />
 *   <HiddenLoopStart Value="5" />
 *   <HiddenLoopEnd Value="167" />
 * </Loop>
 * ```
 *
 * + PMI-piano-editProject[Etude_for_improv_op1-1 etc].als
 *
 * ```xml
 * <!-- Midi clip `080401-phraze capture[Live MIDI tool]#3-Emperor` の xml -->
 * <Loop>
 *   <LoopStart Value="-4" />
 *   <LoopEnd Value="116" />
 *   <StartRelative Value="0" />
 *   <LoopOn Value="false" />
 *   <OutMarker Value="116" />
 *   <HiddenLoopStart Value="0" />
 *   <HiddenLoopEnd Value="116" />
 * </Loop>
 * ```
 *
 * ```xml
 * <!-- Midi clip `080402-phraze capture[Live MIDI tool]]-Emperor@DEF_SIV-test` の xml -->
 * <Loop>
 *   <LoopStart Value="-4" />
 *   <LoopEnd Value="116" />
 *   <StartRelative Value="0" />
 *   <LoopOn Value="false" />
 *   <OutMarker Value="116" />
 *   <HiddenLoopStart Value="0.440226960539460532" />
 *   <HiddenLoopEnd Value="116.44022696053946" />
 * </Loop>
 * ```
 */
export type TLoop = {
  /** Serialized Clip Start marker and active Loop Start candidate. */
  LoopStart: TNumValueAttribute;
  /** Clip End marker and active Loop End candidate. */
  LoopEnd: TNumValueAttribute;
  /** Source start offset relative to `LoopStart`. */
  StartRelative: TNumValueAttribute;
  /** Whether the Loop brace is enabled. */
  LoopOn: TBoolValueAttribute;
  /** Parsed marker not used by the resolved clip timeline. */
  OutMarker: TNumValueAttribute;
  /** Hidden Loop Start candidate. */
  HiddenLoopStart: TNumValueAttribute;
  /** Loop Length despite the element name. */
  HiddenLoopEnd: TNumValueAttribute;
};
export type TRemoteableTimeSignature = {
  Id: string;
  Numerator: TNumValueAttribute;
  Denominator: TNumValueAttribute;
  Time: TNumValueAttribute;
};
export type TTimeSignature = {
  TimeSignatures: {
    RemoteableTimeSignature: TRemoteableTimeSignature | TRemoteableTimeSignature[];
  };
};
/**
 * `/Ableton/LiveSet/Tracks/MidiTrack[]/DeviceChain/MainSequencer/ClipTimeable/ArrangerAutomation/Events/MidiClip`
 */
export type TMidiClip = {
  Id: `${number}`;
  /**
   * clip start time (beat)
   *
   * NOTE: Arrangement position (absolute value) on arranger timeline.
   */
  Time: `${number}`;
  /**
   * same as `Time` (maybe)
   *
   * ```
   * "/Ableton/LiveSet/Tracks/MidiTrack[1]/DeviceChain/MainSequencer/ClipTimeable/ArrangerAutomation/Events/MidiClip[1]/CurrentStart"
   * ```
   */
  CurrentStart: TNumValueAttribute;
  /**
   * Clip end time (beat)
   *
   * ```
   * "/Ableton/LiveSet/Tracks/MidiTrack[1]/DeviceChain/MainSequencer/ClipTimeable/ArrangerAutomation/Events/MidiClip[1]/CurrentEnd"
   * ```
   */
  CurrentEnd: TNumValueAttribute;
  Loop: TLoop;
  Name: TValueObject;
  /**
   * empty string or some string given
   * + Edited `annotation` are recorded here.
   */
  Annotation: TValueObject;
  /**
   * Clip color index (live color palette)
   */
  Color: TColorValueObject;
  /**
   * Disable/Enable clip
   * ```
   * true | false
   * ```
   */
  Disabled: TBoolValueAttribute;
  /**
   * The TimeSignature
   *
   * NOTE: This is the time signature of the clip.
   */
  TimeSignature: TTimeSignature;
  /**
   * + maybe selected time position in `Clip property view`
   */
  TimeSelection: {
    /** Selection start */
    AnchorTime: TNumValueAttribute;
    /** Selection end */
    OtherTime: TNumValueAttribute;
  };
  /**
   * ```xml
   * <!-- e.g note empty clip (live 12.x) -->
   * <Notes>
   *   <KeyTracks />
   *   <PerNoteEventStore>
   *     <EventLists />
   *   </PerNoteEventStore>
   *   <NoteProbabilityGroups />
   *   <ProbabilityGroupIdGenerator>
   *     <NextId Value="1" />
   *   </ProbabilityGroupIdGenerator>
   *   <NoteIdGenerator>
   *     <NextId Value="1" />
   *   </NoteIdGenerator>
   * </Notes>
   * ```
   */
  Notes: {
    KeyTracks: {
      KeyTrack?: TKeyTrack | TKeyTrack[];
    };
  };
  /**
   * CC automation root
   */
  Envelopes: {
    Envelopes?: {
      ClipEnvelope: TClipEnvelope | TClipEnvelope[];
    };
  };
  /**
   * `"-1"` or valid number string
   * + __`0`__ index value
   */
  BankSelectCoarse: TNumValueAttribute;
  /**
   * `"-1"` or valid number string
   * + __`0`__ index value
   */
  BankSelectFine: TNumValueAttribute;
  /**
   * `"-1"` or valid number string
   * + __`0`__ index value
   * ```
   * "/Ableton/LiveSet/Tracks/MidiTrack[1]/DeviceChain/MainSequencer/ClipTimeable/ArrangerAutomation/Events/MidiClip[3]/ProgramChange"
   * ```
   */
  ProgramChange: TNumValueAttribute;
};
export type TClipAutomation = {
  Events: {
    MidiClip?: TMidiClip | TMidiClip[];
  };
  AutomationTransformViewState: TAutomationTransformViewState;
};
