/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import {URL_TEST_VECTORS as JAVASCRIPT_URL_TEST_VECTORS} from '../testing/testvectors/javascript_url_sanitizer_test_vectors';
import {URL_TEST_VECTORS as RESTRICTIVELY_SANITIZE_URL_TEST_VECTORS} from '../testing/testvectors/restrictively_sanitize_url_test_vectors';

import {
  extractScheme,
  restrictivelySanitizeUrl,
  sanitizeJavaScriptUrl,
} from '../../src/builders/url_builders';

describe('url_sanitizer', () => {
  describe('sanitizeJavaScriptUrl', () => {
    for (const v of JAVASCRIPT_URL_TEST_VECTORS) {
      it(`sanitizes javascript: URLs correctly`, () => {
        if (v.expected === 'about:invalid#zClosurez') {
          expect(sanitizeJavaScriptUrl(v.input)).toEqual(undefined);
        } else {
          expect(sanitizeJavaScriptUrl(v.input)).toEqual(v.expected);
        }
      });
    }
  });

  describe('extractScheme', () => {
    it('extracts explicit schemes', () => {
      expect(extractScheme('https://google.com')).toEqual('https:');
      expect(extractScheme('http://google.com')).toEqual('http:');
      expect(extractScheme('javascript:alert(1)')).toEqual('javascript:');
      expect(extractScheme('data:text/plain,hi')).toEqual('data:');
      expect(extractScheme('mailto:a@b.com')).toEqual('mailto:');
    });

    it('assumes https: for relative URLs', () => {
      expect(extractScheme('')).toEqual('https:');
      expect(extractScheme('/')).toEqual('https:');
      expect(extractScheme('/path?a=b#c')).toEqual('https:');
      expect(extractScheme('relative/path')).toEqual('https:');
      expect(extractScheme('./foo:bar')).toEqual('https:');
      expect(extractScheme('//example.com/path')).toEqual('https:');
      expect(extractScheme('#fragment')).toEqual('https:');
      expect(extractScheme('?query=1')).toEqual('https:');
    });

    it('returns undefined for invalid URLs', () => {
      expect(extractScheme('http://[::1')).toBeUndefined();
      expect(extractScheme('http://foo:99999')).toBeUndefined();
      expect(extractScheme('https://')).toBeUndefined();
      expect(extractScheme('http://www.f\u0000\u0000.com')).toBeUndefined();
      expect(extractScheme('//')).toBeUndefined();
    });
  });

  describe('restrictivelySanitizeUrl', () => {
    for (const v of RESTRICTIVELY_SANITIZE_URL_TEST_VECTORS) {
      it(`sanitizes URLs correctly`, () => {
        expect(restrictivelySanitizeUrl(v.input)).toEqual(v.expected);
      });
    }

    it('sanitizes invalid URLs to about:invalid#zClosurez', () => {
      expect(restrictivelySanitizeUrl('http://[::1')).toEqual(
        'about:invalid#zClosurez',
      );
      expect(restrictivelySanitizeUrl('http://foo:99999')).toEqual(
        'about:invalid#zClosurez',
      );
      expect(restrictivelySanitizeUrl('https://')).toEqual(
        'about:invalid#zClosurez',
      );
    });
  });
});
