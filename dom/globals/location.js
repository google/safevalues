"use strict";
/**
 * @license
 * Copyright Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.setLocationHref = setLocationHref;
exports.locationReplace = locationReplace;
exports.locationAssign = locationAssign;
const url_builders_1 = require("../../builders/url_builders");
/**
 * setLocationHref safely sets {@link Location.href} on the given
 * {@link Location} with given {@link Url}.
 */
function setLocationHref(loc, url) {
    const sanitizedUrl = (0, url_builders_1.unwrapUrlOrSanitize)(url);
    if (sanitizedUrl !== undefined) {
        loc.href = sanitizedUrl;
    }
}
/**
 * locationReplace safely calls {@link Location.replace} on the given
 * {@link Location} with given {@link Url}.
 */
function locationReplace(loc, url) {
    const sanitizedUrl = (0, url_builders_1.unwrapUrlOrSanitize)(url);
    if (sanitizedUrl !== undefined) {
        loc.replace(sanitizedUrl);
    }
}
/**
 * locationAssign safely calls {@link Location.assign} on the given
 * {@link Location} with given {@link Url}.
 */
function locationAssign(loc, url) {
    const sanitizedUrl = (0, url_builders_1.unwrapUrlOrSanitize)(url);
    if (sanitizedUrl !== undefined) {
        loc.assign(sanitizedUrl);
    }
}
