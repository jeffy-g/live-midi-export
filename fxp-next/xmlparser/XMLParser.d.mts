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
import type { TValidatorOptions } from "../validator.mjs";
import type { TInternalParserConstructor, TParseReturn, TOptionsWithPreserve, TPartialOptionsWithPreserve, TOptionalBoolean } from "./ParserContract.mts";
/**
 * + default parser: __`NodeMapSwitch`__, see {@link NodeMapSwitch}
 *
 * @template {TOptionalBoolean} TPreserve
 */
export default class XMLParser<TPreserve extends TOptionalBoolean = undefined> {
  /**
   * @template {boolean} T
   * @param {TPartialOptionsWithPreserve<T>} options
   * @param {TInternalParserConstructor<T>=} implementation
   */
  static create<T extends TOptionalBoolean = undefined>(options?: TPartialOptionsWithPreserve<T>, implementation?: TInternalParserConstructor<T>): XMLParser<T>;
  /** @type {TCountableRecord} */
  private externalEntitiesProxy;
  /** @type {boolean} */
  private didInjectEntities;
  /** @type {IInternalParser<TPreserve>} */
  private parser;
  /** @type {TOptionsWithPreserve<TPreserve>} */
  options: TOptionsWithPreserve<TPreserve>;
  /**
   * @param {TPartialOptionsWithPreserve<TPreserve>=} partialOptions
   * @param {TInternalParserConstructor<TPreserve>=} implementation
   */
  constructor(partialOptions?: TPartialOptionsWithPreserve<TPreserve>, implementation?: TInternalParserConstructor<TPreserve>);
  /**
   * @param {TPartialOptionsWithPreserve<TPreserve>=} partialOptions
   * @param {boolean=} resetExternalEntities
   * @since v0.19.0
   */
  updateOptions(partialOptions?: TPartialOptionsWithPreserve<TPreserve>, resetExternalEntities?: boolean | undefined): void;
  get externalEntities(): Record<string, string>;
  /**
   * Parse XML dats to JS object
   *
   * @param {string | Buffer} xmlData
   * @param {boolean | Partial<TValidatorOptions>=} validationOption
   * @returns {TParseReturn<TPreserve>}
   */
  parse(xmlData: string | Buffer, validationOption?: boolean | Partial<TValidatorOptions>): TParseReturn<TPreserve>;
  /**
   * @param {string} key
   * @param {string} value
   */
  addEntity(key: string, value: string): void;
  static getMetaDataSymbol(): symbol;
}
