/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  SafeStyleSheet,
  unwrapStyleSheet,
} from '../../internals/style_sheet_impl.js';

// CSSStyleSheet.replaceSync and CSSStyleSheet.replace are missing from
// TypeScript 4.7's lib.dom.d.ts (used in OSS CI). Use an intersection assertion
// instead of `declare` to avoid polluting Closure externs in google3.
type ConstructableStyleSheet = CSSStyleSheet & {
  replaceSync(text: string): void;
  replace(text: string): Promise<CSSStyleSheet>;
};

/**
 * Safely calls {@link CSSStyleSheet.replaceSync} on the given
 * {@link CSSStyleSheet} with the given {@link SafeStyleSheet}.
 */
export function cssStyleSheetReplaceSync(
  sheet: CSSStyleSheet,
  styleSheet: SafeStyleSheet,
): void {
  (sheet as ConstructableStyleSheet).replaceSync(unwrapStyleSheet(styleSheet));
}

/**
 * Safely calls {@link CSSStyleSheet.replace} on the given
 * {@link CSSStyleSheet} with the given {@link SafeStyleSheet}.
 */
export function cssStyleSheetReplace(
  sheet: CSSStyleSheet,
  styleSheet: SafeStyleSheet,
): Promise<CSSStyleSheet> {
  return (sheet as ConstructableStyleSheet).replace(
    unwrapStyleSheet(styleSheet),
  );
}

/**
 * Safely calls {@link CSSStyleSheet.insertRule} or
 * {@link CSSGroupingRule.insertRule} with the given {@link SafeStyleSheet}.
 */
export function cssStyleSheetInsertRule(
  sheetOrRule: CSSStyleSheet | CSSGroupingRule,
  rule: SafeStyleSheet,
  index?: number,
): number {
  return sheetOrRule.insertRule(unwrapStyleSheet(rule), index);
}
