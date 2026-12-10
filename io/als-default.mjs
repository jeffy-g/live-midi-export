var __decorate =
  (this && this.__decorate) ||
  function (decorators, target, key, desc) {
    var c = arguments.length,
      r = c < 3 ? target : desc === null ? (desc = Object.getOwnPropertyDescriptor(target, key)) : desc,
      d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if ((d = decorators[i])) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return (c > 3 && r && Object.defineProperty(target, key, r), r);
  };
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
/// <reference types="vite/client" preserve="true"/>
/**
 * @file src/io/als-default.mts
 * @command jstool -cmd cmtTrick -root src/io -test "re/\\.mts$/"
 */
import { ufs, isNode, selectFromEnv } from "../lib/core/utils.mjs";
import { XMLParser, NodeMapParser } from "../fxp-next/parser.mjs";
import inspects, {
  time,
} from "../debug/inspect.mjs";
/**
 * @import { ILiveAlsReader, TAlsInput } from "./live-als-reader.mts";
 * @import { TAbletonAls } from "../types/index.mts";
 * @import { TOptionsWithPreserve, TInternalParserConstructor } from "../fxp-next/parser.mjs";
 * @typedef {Parameters<(typeof XMLParser)["prototype"]["parse"]>[1]} TParseOptions
 */
import { gunzipSync as tinyGunzipSync } from "../fflate-div/gunzip.sync.origin.mjs";
/**
 * @typedef {(data: Uint8Array) => Uint8Array} TGunzipSync
 * @type {TGunzipSync}
 */
let gunzipSync;
{
  const nodeZlib = globalThis.process?.getBuiltinModule?.(/* @vite-ignore */ /* webpackIgnore: true */ "node:zlib");
  const nativeGunzip = nodeZlib?.gunzipSync;
  const gunzipOptions = { chunkSize: 1024 * 1024 };
  gunzipSync = nativeGunzip ? (data) => nativeGunzip(data, gunzipOptions) : tinyGunzipSync;
  /** check custom fflate */
}
/**
 * Universal TextDecoder instance (works in Node + Web)
 */
const decoder = new TextDecoder("utf-8");
/**
 * Reads XML text from ALS or XML source.
 * @param {TAlsInput} pathOrBlob
 * @returns {Promise<string>}
 */
const readXmlText = async (pathOrBlob) => {
  /** @type {string} */
  let filePath;
  /** @type {Uint8Array} */
  let uint8;
  if (typeof pathOrBlob !== "string") {
    const arrayBuffer = await pathOrBlob.arrayBuffer();
    uint8 = new Uint8Array(arrayBuffer);
    filePath = pathOrBlob.name ?? "";
  } else {
    uint8 = await ufs.readFile((filePath = pathOrBlob), { format: "binary" });
  }
  return handleBuffer(uint8, ufs.extname(filePath));
};
/**
 * Checks whether buffer is gzip format.
 * @param {Uint8Array} buf
 */
const isGzip = (buf) => buf[0] === 0x1f && buf[1] === 0x8b;
/**
 * Handles decompression or direct text reading.
 * @param {Uint8Array} buf
 * @param {string} ext
 */
const handleBuffer = (buf, ext) => {
  if (ext === ".als" || isGzip(buf)) {
    const xmlBuffer = gunzipSync(buf);
    return decoder.decode(xmlBuffer);
  } else if (ext === ".xml" || !ext.length) {
    return decoder.decode(buf);
  }
  throw new Error("Not a valid ALS or XML file.");
};
let AlsXMLParser =
  /**
   * @extends {XMLParser}
   */
  class AlsXMLParser extends XMLParser {
    /**
     * @param {TOptionsWithPreserve} options
     * @param {TInternalParserConstructor} ctor
     */
    constructor(options, ctor) {
      super(options, ctor);
    }
    /**
     * @param {string | Buffer} xmlData
     * @param {TParseOptions} validationOptions
     */
    parse(xmlData, validationOptions) {
      return super.parse(xmlData, validationOptions);
    }
  };
AlsXMLParser = __decorate(
  [
    inspects.injectAspect(time),
    /**
     * @extends {XMLParser}
     */
  ],
  AlsXMLParser,
);
const ParserCtor = /** @type {typeof XMLParser} */ (
  selectFromEnv("ENABLE_LME_INSPECT", (envValue) => {
    if (envValue) {
      return AlsXMLParser;
    } else {
      return XMLParser;
    }
  })
);
const parserOpt = /** @type {TOptionsWithPreserve} */ ({
  ignoreEOL: true,
  textPolicy: "skip",
  ignoreAttributes: false,
  attributeNamePrefix: "",
  alwaysCreateTextNode: true,
});
const parser = new ParserCtor(parserOpt, /** @type {TInternalParserConstructor} */ (isNode ? NodeMapParser : void 0));
/**
 * Universal ALS reader implementation
 * @type {ILiveAlsReader}
 */
export const DefaultAlsReader = {
  name: "ZlibAlsReader",
  /**
   * @param {TAlsInput} input
   */
  async parse(input) {
    const xmlText = await readXmlText(input);
    return /** @type {TAbletonAls} */ (parser.parse(xmlText));
  },
};