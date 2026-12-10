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
 * @file src/types/live/routing/index.mts
 * @summary Routing and device chain related type definitions for Ableton Live XML parsing.
 */
import type { TValueObject, TIdAttribute } from "../_internal/commons.mts";
export type TRouting = {
  /** e.g. "MidiOut/Track.16/DeviceIn.0.0" */
  Target: TValueObject;
  /** Display name (upper row), e.g. "Kontakt8" */
  UpperDisplayString: TValueObject;
  /**
   * Display name (lower row), e.g. "1-Kontakt 8"
   *
   * + Other MidiOut
   *   + `"MidiOut/External.Dev:Default App Loopback (A)/9"` - `"Ch. 10"`
   *   + `"MidiOut/External.Dev:Microsoft GS Wavetable Synth/9"` - `"Ch. 10"`
   *
   * ```js
   * const targetToken = midiTrack.DeviceChain.MidiOutputRouting.LowerDisplayString.Value;
   * const match = /.+?(\d+)/.exec(targetToken);
   * if (match) return +match[1];
   * ```
   */
  LowerDisplayString: TValueObject;
  /** Optional MPE settings (present if device supports MPE) */
  MpeSettings?: {
    /**
     * Zone type (inferred):
     *  - 0 = Lower
     *  - 1 = Upper
     *  - otherwise = raw number
     *
     * NOTE: This explanation is inference, since official spec/data is not published.
     */
    ZoneType: TValueObject;
    /** First channel of MPE zone, e.g. 1 */
    FirstNoteChannel: TValueObject;
    /** Last channel of MPE zone, e.g. 15 */
    LastNoteChannel: TValueObject;
  };
};
export type TSourceContext = {
  Value: {
    BranchSourceContext: TIdAttribute & {
      OriginalFileRef: {};
      BrowserContentPath: TValueObject;
      PresetRef: {};
      BranchDeviceId: TValueObject;
    };
  };
};
export type TDeviceChainInTrackDeviceChain = {
  Devices: {
    PluginDevice?: {
      SourceContext: TSourceContext;
      PluginDesc: unknown;
    };
    AudioEffectGroupDevice?: {};
  };
};
