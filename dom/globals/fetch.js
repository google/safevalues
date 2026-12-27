"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.IncorrectContentTypeError = void 0;
exports.fetchResourceUrl = fetchResourceUrl;
/**
 * @fileoverview
 * Functions which allow fetch() on resourceUrls to be
 * interpreted as SafeHtml or SafeScript.
 */
const html_impl_1 = require("../../internals/html_impl");
const resource_url_impl_1 = require("../../internals/resource_url_impl");
const script_impl_1 = require("../../internals/script_impl");
const style_sheet_impl_1 = require("../../internals/style_sheet_impl");
/**
 * IncorrectTypeError represents an error that can occur with {@link
 * fetchResourceUrl} when the server responds with a content type that would be
 * unsafe for the type of content requested.
 */
class IncorrectContentTypeError extends Error {
    url;
    typeName;
    contentType;
    constructor(url, typeName, contentType) {
        super(`${url} was requested as a ${typeName}, but the response Content-Type, "${contentType} is not appropriate for this type of content.`);
        this.url = url;
        this.typeName = typeName;
        this.contentType = contentType;
    }
}
exports.IncorrectContentTypeError = IncorrectContentTypeError;
/**
 * This causes the compiler to better optimize `createHtmlInternal` calls, where
 * previously it was building and including the whole module without
 * tree-shaking.
 *
 */
function privatecreateHtmlInternal(html) {
    return (0, html_impl_1.createHtmlInternal)(html);
}
/**
 * fetches a given {@link TrustedResourceUrl},
 * and returns a value which can be turned into a given safe type.
 */
async function fetchResourceUrl(u, init) {
    const response = await fetch((0, resource_url_impl_1.unwrapResourceUrl)(u).toString(), init);
    /**
     * the content type type of the response, excluding any MIME params
     */
    const mimeType = response.headers
        .get('Content-Type')
        ?.split(';', 2)?.[0]
        ?.toLowerCase();
    return {
        async html() {
            if (mimeType !== 'text/html') {
                throw new IncorrectContentTypeError(response.url, 'SafeHtml', 'text/html');
            }
            const text = await response.text();
            return privatecreateHtmlInternal(text);
        },
        async script() {
            // see:
            // https://html.spec.whatwg.org/multipage/scripting.html#scriptingLanguages
            if (mimeType !== 'text/javascript' &&
                mimeType !== 'application/javascript') {
                throw new IncorrectContentTypeError(response.url, 'SafeScript', 'text/javascript');
            }
            const text = await response.text();
            return (0, script_impl_1.createScriptInternal)(text);
        },
        async styleSheet() {
            if (mimeType !== 'text/css') {
                throw new IncorrectContentTypeError(response.url, 'SafeStyleSheet', 'text/css');
            }
            const text = await response.text();
            return (0, style_sheet_impl_1.createStyleSheetInternal)(text);
        },
    };
}
