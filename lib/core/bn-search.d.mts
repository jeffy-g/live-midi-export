/*!
 * Original Source: @tonejs/midi
 * Original License: MIT License (https://github.com/Tonejs/Midi/blob/master/LICENSE.md)
 *
 * This file is part of the live-midi-export project.
 * Copyright (c) 2025 jeffy-g
 * Released under the MIT license.
 *
 * The original license text can be found in THIRD-PARTY-LICENSES.
 */
/**
 * @file src/lib/core/bn-search.mts
 */
/**
 * Return the index of the element at or before the given property
 *
 * + find Last IndexAt Or Before
 *
 * Return the index of the last element whose property is
 * less than or equal to the target value. (2026/07/30 00:56:12)
 *
 * + upperBoundIndex - 1
 *
 * @internal
 */
export declare const floorIndex: <GItem, GKey extends keyof GItem>(array: GItem[], value: GItem[GKey], prop: GKey) => number;
/**
 * + lowerBoundIndex
 * @internal
 */
export declare const ceilIndex: <GItem, GKey extends keyof GItem>(array: GItem[], value: GItem[GKey], prop: GKey) => number;
/**
 * Does a binary search to insert the note
 * in the correct spot in the array
 * @internal
 */
export declare const insert: <GItem, GKey extends keyof GItem>(items: GItem[], item: GItem, prop: GKey) => void;
