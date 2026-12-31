/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {SafeStyleSheet} from '../../../src/internals/style_sheet_impl';
import {testonlyStyleSheet} from '../../testing/conversions';

import {
  cssStyleSheetInsertRule,
  cssStyleSheetReplace,
  cssStyleSheetReplaceSync,
} from '../../../src/dom/globals/css_style_sheet';

describe('CSSStyleSheet API wrappers', () => {
  describe('cssStyleSheetReplaceSync', () => {
    it('replaces stylesheet rules synchronously', () => {
      const sheet = new CSSStyleSheet();

      cssStyleSheetReplaceSync(
        sheet,
        testonlyStyleSheet('body { color: red; }'),
      );

      expect(sheet.cssRules.length).toBe(1);
      expect(sheet.cssRules[0].cssText).toContain('color: red');
    });

    it('throws when passed a non-SafeStyleSheet value', () => {
      const sheet = new CSSStyleSheet();

      expect(() => {
        cssStyleSheetReplaceSync(
          sheet,
          'body { color: red; }' as unknown as SafeStyleSheet,
        );
      }).toThrow();
    });
  });

  describe('cssStyleSheetReplace', () => {
    it('replaces stylesheet rules asynchronously', async () => {
      const sheet = new CSSStyleSheet();

      const updatedSheet = await cssStyleSheetReplace(
        sheet,
        testonlyStyleSheet('p { color: blue; }'),
      );

      expect(updatedSheet).toBe(sheet);
      expect(sheet.cssRules.length).toBe(1);
      expect(sheet.cssRules[0].cssText).toContain('color: blue');
    });

    it('throws when passed a non-SafeStyleSheet value', () => {
      const sheet = new CSSStyleSheet();

      expect(() =>
        cssStyleSheetReplace(
          sheet,
          'p { color: blue; }' as unknown as SafeStyleSheet,
        ),
      ).toThrow();
    });
  });

  describe('cssStyleSheetInsertRule', () => {
    it('inserts a rule into a CSSStyleSheet', () => {
      const sheet = new CSSStyleSheet();

      const index = cssStyleSheetInsertRule(
        sheet,
        testonlyStyleSheet('div { color: green; }'),
      );

      expect(index).toBe(0);
      expect(sheet.cssRules.length).toBe(1);
      expect(sheet.cssRules[0].cssText).toContain('color: green');
    });

    it('inserts a rule at the specified index', () => {
      const sheet = new CSSStyleSheet();
      cssStyleSheetInsertRule(sheet, testonlyStyleSheet('a { color: red; }'));

      const index = cssStyleSheetInsertRule(
        sheet,
        testonlyStyleSheet('b { color: blue; }'),
        1,
      );

      expect(index).toBe(1);
      expect(sheet.cssRules.length).toBe(2);
      expect(sheet.cssRules[1].cssText).toContain('color: blue');
    });

    it('inserts a rule into a CSSGroupingRule', () => {
      const sheet = new CSSStyleSheet();
      cssStyleSheetInsertRule(sheet, testonlyStyleSheet('@media screen {}'));
      const mediaRule = sheet.cssRules[0] as CSSMediaRule;

      const index = cssStyleSheetInsertRule(
        mediaRule,
        testonlyStyleSheet('span { color: purple; }'),
      );

      expect(index).toBe(0);
      expect(mediaRule.cssRules.length).toBe(1);
      expect(mediaRule.cssRules[0].cssText).toContain('color: purple');
    });

    it('throws when passed a non-SafeStyleSheet value', () => {
      const sheet = new CSSStyleSheet();

      expect(() => {
        cssStyleSheetInsertRule(
          sheet,
          'div { color: green; }' as unknown as SafeStyleSheet,
        );
      }).toThrow();
    });
  });
});
