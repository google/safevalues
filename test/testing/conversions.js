"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.testonlyHtml = testonlyHtml;
exports.testonlyScript = testonlyScript;
exports.testonlyResourceUrl = testonlyResourceUrl;
exports.testonlyUrl = testonlyUrl;
exports.testonlyStyleSheet = testonlyStyleSheet;
/**
 * @fileoverview A set of conversions to safe types, to be used for testing
 * purposes. These utility methods perform no validation, and the
 * resulting instances may violate type contracts.
 *
 * These methods are useful when types are constructed in a manner where using
 * the production API is too inconvenient. Please do use the production API
 * whenever possible; there is value in having tests reflect common usage and it
 * avoids, by design, non-contract complying instances from being created.
 */
const html_impl_1 = require("../internals/html_impl");
const resource_url_impl_1 = require("../internals/resource_url_impl");
const script_impl_1 = require("../internals/script_impl");
const style_sheet_impl_1 = require("../internals/style_sheet_impl");
/**
 * Turns a string into SafeHtml for testing purposes. This function is for use
 * in tests only and must never be used in production code.
 */
function testonlyHtml(s) {
    return (0, html_impl_1.createHtmlInternal)(s);
}
/**
 * Turns a string into SafeScript for testing API purposes. This function is for
 * use in tests only and must never be used in production code.
 */
function testonlyScript(s) {
    return (0, script_impl_1.createScriptInternal)(s);
}
/**
 * Turns a string into TrustedResourceUrl for testing purposes. This function is
 * for use in tests only and must never be used in production code.
 */
function testonlyResourceUrl(s) {
    return (0, resource_url_impl_1.createResourceUrlInternal)(s);
}
/**
 * Turns a string into SafeStyleSheet for testing API purposes. This function is
 * for use in tests only and must never be used in production code.
 */
function testonlyStyleSheet(s) {
    return (0, style_sheet_impl_1.createStyleSheetInternal)(s);
}
