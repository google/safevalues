"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.setAnchorHref = setAnchorHref;
exports.setAnchorHrefLite = setAnchorHrefLite;
const url_builders_1 = require("../../builders/url_builders");
/**
 * Sets the Href attribute from the given Url.
 */
function setAnchorHref(anchor, url) {
    const sanitizedUrl = (0, url_builders_1.unwrapUrlOrSanitize)(url);
    if (sanitizedUrl !== undefined) {
        anchor.href = sanitizedUrl;
    }
}
