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
import type {
  IInternalParser,
  TParseReturn,
  TOptionsWithPreserve,
  TOptionalBoolean,
} from "./ParserContract.mts";

/** Proto-safety:
 * - tag "__proto__": pinned via defineProperty (first occurrence), then direct writes
 * - attribute "__proto__": set via setAttrFast at creation time
 *
 * @template {TOptionalBoolean} TPreserve
 */
export default class NodeMapParser<TPreserve extends TOptionalBoolean = undefined> implements IInternalParser<TPreserve> {
  /** @type {TOptionsWithPreserve<TPreserve>} */
  options: TOptionsWithPreserve<TPreserve>;

  /**
   * @param {TOptionsWithPreserve<TPreserve>=} options
   */
  constructor(options?: TOptionsWithPreserve<TPreserve>);
  /**
   * @param {TOptionsWithPreserve<TPreserve>} options
   * @param {boolean=} resetExternalEntities
   * @since v0.19.0
   */
  updateOptions(options: TOptionsWithPreserve<TPreserve>, resetExternalEntities?: boolean): void;
  /**
   * @param {Record<string, string>} externalEntities
   */
  addExternalEntities(externalEntities: Record<string, string>): void;
  /**
   * @param {string} xmlData
   * @returns {TParseReturn<TPreserve>}
   */
  parseXml(xmlData: string): TParseReturn<TPreserve>;
}
