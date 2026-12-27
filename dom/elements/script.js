"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.setScriptTextContent = setScriptTextContent;
exports.setScriptSrc = setScriptSrc;
const resource_url_impl_1 = require("../../internals/resource_url_impl");
const script_impl_1 = require("../../internals/script_impl");
const window_1 = require("../globals/window");
/** Propagates CSP nonce to dynamically created scripts. */
function setNonceForScriptElement(script) {
    const nonce = (0, window_1.getScriptNonce)(script.ownerDocument);
    if (nonce) {
        script.setAttribute('nonce', nonce);
    }
}
/** Sets textContent from the given SafeScript. */
function setScriptTextContent(script, v, options) {
    script.textContent = (0, script_impl_1.unwrapScript)(v);
    if (options?.omitNonce)
        return;
    setNonceForScriptElement(script);
}
/** Sets the Src attribute using a TrustedResourceUrl */
function setScriptSrc(script, v, options) {
    script.src = (0, resource_url_impl_1.unwrapResourceUrl)(v);
    if (options?.omitNonce)
        return;
    setNonceForScriptElement(script);
}
