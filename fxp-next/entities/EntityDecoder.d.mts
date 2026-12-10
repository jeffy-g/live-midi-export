/*!
// Copyright jeffy-g 2026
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
 * @file ts/entities/EntityDecoder.mts
 * @desc Production entity decoder for XML and HTML named/numeric entities.
 */
export type TEntityMap = Record<string, string>;
/* eslint-disable @typescript-eslint/naming-convention */
export type TXML_ENTITIES_Key = keyof typeof XML_ENTITIES;
export declare const XML_ENTITIES: Readonly<{
  amp: "&";
  lt: "<";
  gt: ">";
  quot: '"';
  apos: "'";
}>;
/**
 * `HTML5_ENTITIES` is initialized and asked if it is available.
 */
export declare const available: () => boolean;
/**
 * This function retrieves references, assuming HTML5_ENTITIES is being used.
 *
 * + It throws an error if the object is not loaded.
 *q
 * @returns {TEntityMap} The loaded html entities map
 * @throws {Error} It throws an error if the object is not loaded.
 */
export declare const getHTML5Entities: () => TEntityMap;
/**
 * ### Restriction: maxNameSize: 31, maxValueSize: 2
 * @param {TEntityMap} map
 */
export declare const injectHTMLEntities: (map: TEntityMap) => void;
/**
 * @param {string} strValue
 * @param {TEntityMap=} entityMap default: XML predefined entities.
 * @internal
 * @summary usage for benchmark
 */
export declare const decodeEntities: (strValue: string, entityMap?: TEntityMap) => string;
