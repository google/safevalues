"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.IS_NOT_JAVASCRIPT_URL_PATTERN = exports.SanitizableUrlScheme = void 0;
exports.trySanitizeUrl = trySanitizeUrl;
exports.sanitizeUrl = sanitizeUrl;
exports.objectUrlFromSafeSource = objectUrlFromSafeSource;
exports.fromMediaSource = fromMediaSource;
exports.fromTrustedResourceUrl = fromTrustedResourceUrl;
exports.safeUrl = safeUrl;
exports.extractScheme = extractScheme;
exports.reportJavaScriptUrl = reportJavaScriptUrl;
exports.sanitizeJavaScriptUrl = sanitizeJavaScriptUrl;
exports.sanitizeUrlForMigration = sanitizeUrlForMigration;
exports.unwrapUrlOrSanitize = unwrapUrlOrSanitize;
exports.restrictivelySanitizeUrl = restrictivelySanitizeUrl;
exports.addJavaScriptUrlSanitizationCallback = addJavaScriptUrlSanitizationCallback;
exports.removeJavaScriptUrlSanitizationCallback = removeJavaScriptUrlSanitizationCallback;
const dev_1 = require("../environment/dev");
/**
 * Extracts the scheme from the given URL. If the URL is relative, https: is
 * assumed. Returns undefined if the URL fails to parse.
 * @param url The URL to extract the scheme from.
 * @return the URL scheme, or undefined if the URL is invalid.
 */
function extractScheme(url) {
    let parsedUrl;
    try {
        // Pass a synthetic https: base so relative URLs resolve to https:, while
        // invalid URLs still throw instead of being treated as relative.
        parsedUrl = new URL(url, 'https://a');
    }
    catch (e) {
        return undefined;
    }
    return parsedUrl.protocol;
}
// We can't use an ES6 Set here because gws somehow depends on this code and
// doesn't want to pay the cost of a polyfill.
const ALLOWED_SCHEMES = ['data:', 'http:', 'https:', 'mailto:', 'ftp:'];
/**
 * A pattern that blocks javascript: URLs. Matches
 * (a) Urls with an explicit scheme that is not javascript and that only has
 *     alphanumeric or [.-+_] characters; or
 * (b) Urls with no explicit scheme. The pattern allows the first colon
 *     (`:`) character to appear after one of  the `/` `?` or `#` characters,
 *     which means the colon appears in path, query or fragment part of the URL.
 */
exports.IS_NOT_JAVASCRIPT_URL_PATTERN = /^\s*(?!javascript:)(?:[\w+.-]+:|[^:/?#]*(?:[/?#]|$))/i;
/**
 * Checks whether a urls has a `javascript:` scheme.
 * If the url has a `javascript:` scheme, reports it and returns true.
 * Otherwise, returns false.
 */
function reportJavaScriptUrl(url) {
    const hasJavascriptUrlScheme = !exports.IS_NOT_JAVASCRIPT_URL_PATTERN.test(url);
    if (hasJavascriptUrlScheme) {
        if (process.env.NODE_ENV !== 'production') {
          console.error(`A URL with content '${url}' was sanitized away.`);
        }
    }
    return hasJavascriptUrlScheme;
}
/**
 * Checks that the URL scheme is not javascript.
 * The URL parsing relies on the URL API in browsers that support it.
 * @param url The URL to sanitize for a SafeUrl sink.
 * @return undefined if url has a javascript: scheme, the original URL
 *     otherwise.
 */
function sanitizeJavaScriptUrl(url) {
    if (reportJavaScriptUrl(url)) {
        return undefined;
    }
    return url;
}
/**
 * Type alias for URLs passed to DOM sink wrappers.
 */
export type Url = string;
/**
 * Adapter to sanitize string URLs in DOM sink wrappers.
 * @return undefined if the URL was sanitized.
 */
function unwrapUrlOrSanitize(url) {
    return sanitizeJavaScriptUrl(url);
}
/**
 * Sanitizes a URL restrictively.
 * This sanitizer protects against XSS and potentially other uncommon and
 * undesirable schemes that an attacker could use e.g. phishing (tel:, callto:
 * ssh: etc schemes). This sanitizer is primarily meant to be used by the HTML
 * sanitizer.
 */
function restrictivelySanitizeUrl(url) {
    const parsedScheme = extractScheme(url);
    if (parsedScheme !== undefined &&
        ALLOWED_SCHEMES.indexOf(parsedScheme.toLowerCase()) !== -1) {
        return url;
    }
    return 'about:invalid#zClosurez';
}
