"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.TypeCannotBeUsedWithIframeIntentError = exports.IframeIntent = void 0;
exports.setIframeSrc = setIframeSrc;
exports.setIframeSrcdoc = setIframeSrcdoc;
exports.setIframeSrcWithIntent = setIframeSrcWithIntent;
exports.setIframeSrcdocWithIntent = setIframeSrcdocWithIntent;
/**
 * @fileoverview Safe iframe helpers and go/intents-for-iframes-for-closure
 */
const html_impl_1 = require("../../internals/html_impl");
const resource_url_impl_1 = require("../../internals/resource_url_impl");
/** Sets the Src attribute using a TrustedResourceUrl */
function setIframeSrc(iframe, v) {
    iframe.src = (0, resource_url_impl_1.unwrapResourceUrl)(v).toString();
}
/** Sets the Srcdoc attribute using a SafeHtml */
function setIframeSrcdoc(iframe, v) {
    iframe.srcdoc = (0, html_impl_1.unwrapHtml)(v);
}
