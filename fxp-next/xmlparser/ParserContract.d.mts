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
 * @file ts/xmlparser/ParserContract.mts
 */
import type {X2jOptions} from "./OptionsBuilder.mts";
import type {TParseReturn, TOptionalBoolean} from "./NodeModel2.mts";
export * from "./OptionsBuilder.mjs";
export * from "./NodeModel2.mjs";
export interface IInternalParser<TPreserve extends TOptionalBoolean = undefined> {
  addExternalEntities(externalEntities: Record<string, string>): void;
  parseXml(xmlData: string): TParseReturn<TPreserve>;
  /**
   * @since v0.19.0
   */
  updateOptions(options: TOptionsWithPreserve<TPreserve>, resetExternalEntities?: boolean): void;
}
export type TInternalParserConstructor<TPreserve extends TOptionalBoolean = undefined> = {
  new (options?: TOptionsWithPreserve<TPreserve>): IInternalParser<TPreserve>;
  prototype: IInternalParser<TPreserve>;
};
export type TOptionsWithPreserve<T extends TOptionalBoolean = undefined> = X2jOptions & {
  preserveOrder?: T;
};
export type TPartialOptionsWithPreserve<T extends TOptionalBoolean = undefined> = Partial<X2jOptions> & {
  preserveOrder?: T;
};
